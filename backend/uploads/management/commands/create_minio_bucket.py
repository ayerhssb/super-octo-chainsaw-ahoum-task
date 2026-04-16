import boto3
from botocore.client import Config
from django.conf import settings
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = 'Create the MinIO bucket if it does not exist'

    def handle(self, *args, **options):
        client = boto3.client(
            's3',
            endpoint_url=f"http://{settings.MINIO_ENDPOINT}",
            aws_access_key_id=settings.MINIO_ACCESS_KEY,
            aws_secret_access_key=settings.MINIO_SECRET_KEY,
            config=Config(signature_version='s3v4'),
            region_name='us-east-1',
        )

        bucket_name = settings.MINIO_BUCKET_NAME

        try:
            client.head_bucket(Bucket=bucket_name)
            self.stdout.write(self.style.SUCCESS(
                f'Bucket "{bucket_name}" already exists.'
            ))
        except Exception:
            try:
                client.create_bucket(Bucket=bucket_name)
                # Set bucket policy to allow public read
                policy = {
                    "Version": "2012-10-17",
                    "Statement": [
                        {
                            "Effect": "Allow",
                            "Principal": {"AWS": "*"},
                            "Action": ["s3:GetBucketLocation", "s3:ListBucket"],
                            "Resource": [f"arn:aws:s3:::{bucket_name}"]
                        },
                        {
                            "Effect": "Allow",
                            "Principal": {"AWS": "*"},
                            "Action": ["s3:GetObject"],
                            "Resource": [f"arn:aws:s3:::{bucket_name}/*"]
                        }
                    ]
                }
                import json
                client.put_bucket_policy(
                    Bucket=bucket_name,
                    Policy=json.dumps(policy)
                )
                self.stdout.write(self.style.SUCCESS(
                    f'Bucket "{bucket_name}" created with public read policy.'
                ))
            except Exception as e:
                self.stdout.write(self.style.ERROR(
                    f'Failed to create bucket: {e}'
                ))
