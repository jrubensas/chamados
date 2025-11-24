"""
Storage backends for MinIO
"""
from django.conf import settings
from minio import Minio
from minio.error import S3Error
import logging
from urllib.parse import urlparse

logger = logging.getLogger(__name__)


class MinIOClient:
    """
    MinIO client wrapper
    """
    def __init__(self):
        try:
            self.client = Minio(
                settings.MINIO_ENDPOINT,
                access_key=settings.MINIO_ACCESS_KEY,
                secret_key=settings.MINIO_SECRET_KEY,
                secure=settings.MINIO_USE_HTTPS
            )
            self.bucket_name = settings.MINIO_BUCKET_NAME
            self._available = False
            self._ensure_bucket_exists()
            self._available = True
            logger.info(f"MinIO client initialized successfully. Endpoint: {settings.MINIO_ENDPOINT}")
        except Exception as e:
            logger.warning(f"MinIO client initialization failed: {e}. Will use fallback storage.")
            self._available = False
            self.client = None
    
    def _ensure_bucket_exists(self):
        """Ensure bucket exists"""
        if not self.client:
            return
        try:
            if not self.client.bucket_exists(self.bucket_name):
                self.client.make_bucket(self.bucket_name)
                logger.info(f"Bucket {self.bucket_name} created")
        except Exception as e:
            logger.error(f"Error ensuring bucket exists: {e}")
            self._available = False
    
    def get_corporation_path(self, corporation_code):
        """Get base path for a corporation"""
        return f"corporations/{corporation_code}"
    
    def is_available(self):
        """Check if MinIO is available"""
        return self._available and self.client is not None
    
    def upload_file(self, file_obj, object_name, content_type=None):
        """
        Upload file to MinIO
        """
        if not self.is_available():
            raise ConnectionError("MinIO is not available")
        
        try:
            file_obj.seek(0)
            file_size = len(file_obj.read())
            file_obj.seek(0)
            
            self.client.put_object(
                self.bucket_name,
                object_name,
                file_obj,
                length=file_size,
                content_type=content_type or 'application/octet-stream'
            )
            
            # Generate URL
            from datetime import timedelta
            expires_seconds = getattr(settings, 'MINIO_URL_EXPIRY', 3600 * 24 * 7)  # Default 7 days
            expires = timedelta(seconds=expires_seconds) if isinstance(expires_seconds, int) else expires_seconds
            url = self.client.presigned_get_object(
                self.bucket_name,
                object_name,
                expires=expires
            )
            
            return url
        except Exception as e:
            logger.error(f"Error uploading file to MinIO: {e}")
            raise
    
    def delete_file(self, object_name):
        """
        Delete file from MinIO
        """
        if not self.is_available():
            raise ConnectionError("MinIO is not available")
        
        try:
            self.client.remove_object(self.bucket_name, object_name)
        except S3Error as e:
            logger.error(f"Error deleting file: {e}")
            raise
    
    def get_file_url(self, object_name, expires=3600):
        """
        Get presigned URL for file
        """
        if not self.is_available():
            raise ConnectionError("MinIO is not available")
        
        try:
            from datetime import timedelta
            expires_timedelta = timedelta(seconds=expires) if isinstance(expires, int) else expires
            return self.client.presigned_get_object(
                self.bucket_name,
                object_name,
                expires=expires_timedelta
            )
        except S3Error as e:
            logger.error(f"Error getting file URL: {e}")
            raise


# Global MinIO client instance (lazy initialization)
_minio_client = None

def get_minio_client():
    """Get MinIO client instance (lazy initialization)"""
    global _minio_client
    if _minio_client is None:
        _minio_client = MinIOClient()
    return _minio_client

# Create a simple object to maintain backward compatibility
class MinIOClientProxy:
    """Proxy for MinIO client to maintain backward compatibility"""
    def upload_file(self, file_obj, object_name, content_type=None):
        return get_minio_client().upload_file(file_obj, object_name, content_type)
    
    def delete_file(self, object_name):
        return get_minio_client().delete_file(object_name)
    
    def get_file_url(self, object_name, expires=3600):
        return get_minio_client().get_file_url(object_name, expires)
    
    def is_available(self):
        return get_minio_client().is_available()

minio_client = MinIOClientProxy()

