"""
Custom exception handlers
"""
from rest_framework.views import exception_handler
from rest_framework import status
from rest_framework.response import Response
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Custom exception handler for DRF
    """
    response = exception_handler(exc, context)
    
    if response is not None:
        custom_response_data = {
            'error': {
                'status_code': response.status_code,
                'message': 'Erro na requisição',
                'details': response.data
            }
        }
        response.data = custom_response_data
    
    else:
        # Handle unexpected exceptions
        logger.exception(exc)
        custom_response_data = {
            'error': {
                'status_code': status.HTTP_500_INTERNAL_SERVER_ERROR,
                'message': 'Erro interno do servidor',
                'details': str(exc) if str(exc) else 'Erro desconhecido'
            }
        }
        response = Response(custom_response_data, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    return response


