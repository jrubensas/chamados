"""
Custom storage backends
"""
from django.conf import settings
from storages.backends.s3 import S3Storage
from minio import Minio
from minio.error import S3Error
import logging

logger = logging.getLogger(__name__)


class MinIOStorage(S3Storage):
    """
    MinIO storage backend
    """
    def __init__(self, *args, **kwargs):
        kwargs.update({
            'access_key': settings.MINIO_ACCESS_KEY,
            'secret_key': settings.MINIO_SECRET_KEY,
            'endpoint_url': f"{'https' if settings.MINIO_USE_HTTPS else 'http'}://{settings.MINIO_ENDPOINT}",
            'bucket_name': settings.MINIO_BUCKET_NAME,
        })
        super().__init__(*args, **kwargs)
    
    def _get_minio_client(self):
        """
        Get MinIO client
        """
        return Minio(
            settings.MINIO_ENDPOINT,
            access_key=settings.MINIO_ACCESS_KEY,
            secret_key=settings.MINIO_SECRET_KEY,
            secure=settings.MINIO_USE_HTTPS
        )
    
    def _ensure_bucket_exists(self, bucket_name):
        """
        Ensure bucket exists
        """
        try:
            client = self._get_minio_client()
            if not client.bucket_exists(bucket_name):
                client.make_bucket(bucket_name)
        except S3Error as e:
            logger.error(f"Error ensuring bucket exists: {e}")


