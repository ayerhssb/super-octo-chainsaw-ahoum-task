import uuid
import boto3
from botocore.client import Config
from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


def get_minio_client():
    """Create and return a MinIO (S3-compatible) client."""
    return boto3.client(
        's3',
        endpoint_url=f"http://{settings.MINIO_ENDPOINT}",
        aws_access_key_id=settings.MINIO_ACCESS_KEY,
        aws_secret_access_key=settings.MINIO_SECRET_KEY,
        config=Config(signature_version='s3v4'),
        region_name='us-east-1',
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def upload_file(request):
    """
    Upload a file to MinIO.
    Returns the public URL of the uploaded file.
    """
    file = request.FILES.get('file')
    if not file:
        return Response(
            {'error': 'No file provided'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validate file size (max 10MB)
    if file.size > 10 * 1024 * 1024:
        return Response(
            {'error': 'File size exceeds 10MB limit'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Generate unique filename
    ext = file.name.rsplit('.', 1)[-1] if '.' in file.name else 'bin'
    filename = f"{uuid.uuid4().hex}.{ext}"
    folder = request.data.get('folder', 'general')
    object_key = f"{folder}/{filename}"

    try:
        client = get_minio_client()

        # Upload file
        client.put_object(
            Bucket=settings.MINIO_BUCKET_NAME,
            Key=object_key,
            Body=file.read(),
            ContentType=file.content_type,
        )

        # Construct the public URL
        file_url = f"http://{settings.MINIO_EXTERNAL_ENDPOINT}/{settings.MINIO_BUCKET_NAME}/{object_key}"

        return Response({
            'url': file_url,
            'key': object_key,
            'filename': filename,
        })

    except Exception as e:
        return Response(
            {'error': f'Upload failed: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
