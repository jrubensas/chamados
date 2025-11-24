"""
Utilities for tickets app
"""
from django.core.files.uploadedfile import UploadedFile
from apps.common.storage_backends import get_minio_client
import uuid
import os


def upload_ticket_attachment(file: UploadedFile, ticket, user=None):
    """
    Upload ticket attachment to MinIO
    """
    # Generate unique filename
    # Organize by corporation: corporations/{code}/tickets/{ticket_number}/{uuid}.ext
    file_ext = os.path.splitext(file.name)[1]
    object_name = f"corporations/{ticket.corporation.code}/tickets/{ticket.ticket_number}/{uuid.uuid4()}{file_ext}"
    
    # Determine file type
    content_type = file.content_type or 'application/octet-stream'
    attachment_type = 'file'
    
    if content_type.startswith('image/'):
        attachment_type = 'image'
    elif content_type.startswith('video/'):
        attachment_type = 'video'
    elif content_type.startswith('audio/'):
        attachment_type = 'audio'
    
    # Upload to MinIO (with fallback to local storage)
    minio_client = get_minio_client()
    if minio_client.is_available():
        try:
            file_url = minio_client.upload_file(file, object_name, content_type)
        except Exception:
            # Fallback to local storage
            from django.core.files.storage import default_storage
            file.seek(0)
            file_path = default_storage.save(object_name, file)
            file_url = default_storage.url(file_path)
    else:
        # Use local storage
        from django.core.files.storage import default_storage
        file.seek(0)
        file_path = default_storage.save(object_name, file)
        file_url = default_storage.url(file_path)
    
    # Create attachment record
    from .models import TicketAttachment
    attachment = TicketAttachment.objects.create(
        ticket=ticket,
        file_name=file.name,
        file_url=file_url,
        file_size=file.size,
        file_type=content_type,
        attachment_type=attachment_type,
        uploaded_by=user
    )
    
    return attachment


def delete_ticket_attachment(attachment):
    """
    Delete ticket attachment from MinIO and database
    """
    # Extract object name from URL
    # URLs presignadas do MinIO têm query params, precisamos extrair o path
    from urllib.parse import urlparse, unquote
    parsed_url = urlparse(attachment.file_url)
    
    # Para URLs presignadas, o path está na query string ou no path
    # Tenta extrair do path primeiro
    object_name = parsed_url.path.lstrip('/')
    
    # Se for URL presignada, pode estar na query string
    if not object_name or object_name == '':
        # Tenta extrair do query string
        from urllib.parse import parse_qs
        query_params = parse_qs(parsed_url.query)
        if 'X-Amz-Algorithm' in query_params or 'AWSAccessKeyId' in query_params:
            # É URL presignada, precisa reconstruir o path
            # O path geralmente está no início da URL antes dos query params
            path_parts = parsed_url.path.split('/')
            if len(path_parts) > 1:
                object_name = '/'.join(path_parts[1:])  # Remove o primeiro '/' vazio
    
    # Se ainda não encontrou, tenta extrair do bucket name
    if not object_name or object_name == '':
        # Para URLs do MinIO, o formato é: http://host:port/bucket/path
        # Remove o bucket name do path
        path_without_bucket = parsed_url.path.lstrip('/').split('/', 1)
        if len(path_without_bucket) > 1:
            object_name = path_without_bucket[1]
    
    # Delete from MinIO (if available)
    from apps.common.storage_backends import get_minio_client
    minio_client = get_minio_client()
    if minio_client.is_available() and object_name:
        try:
            minio_client.delete_file(object_name)
        except Exception as e:
            import logging
            logger = logging.getLogger(__name__)
            logger.warning(f"Error deleting file from MinIO: {e}")
    
    # Soft delete from database
    attachment.soft_delete()

