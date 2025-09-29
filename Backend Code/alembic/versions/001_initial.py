"""Initial migration

Revision ID: 001_initial
Revises: 
Create Date: 2025-09-24 10:00:00.000000
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql
import uuid

# revision identifiers, used by Alembic
revision = '001_initial'
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    # Users table
    op.create_table(
        'users',
        sa.Column('id', sa.String(36), primary_key=True, default=lambda: str(uuid.uuid4())),
        sa.Column('role', sa.String(50), nullable=False),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('email', sa.String(255), nullable=False, unique=True),
        sa.Column('password', sa.String(255), nullable=False),
        sa.Column('phone', sa.String(20)),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('NOW()')),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('NOW()'), onupdate=sa.text('NOW()'))
    )

    # TraderProfiles table
    op.create_table(
        'trader_profiles',
        sa.Column('id', sa.String(36), primary_key=True, default=lambda: str(uuid.uuid4())),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE'), unique=True),
        sa.Column('trades', postgresql.ARRAY(sa.String())),
        sa.Column('bio', sa.Text),
        sa.Column('coverage_radius_km', sa.Integer),
        sa.Column('service_areas', postgresql.ARRAY(sa.String())),
        sa.Column('verification_status', sa.String(50)),
        sa.Column('badges', postgresql.ARRAY(sa.String())),
        sa.Column('avg_rating', sa.Float, default=0),
        sa.Column('review_count', sa.Integer, default=0),
        sa.Column('response_time_slo', sa.String(50))
    )

    # Subscriptions table
    op.create_table(
        'subscriptions',
        sa.Column('id', sa.String(36), primary_key=True, default=lambda: str(uuid.uuid4())),
        sa.Column('trader_id', sa.String(36), sa.ForeignKey('trader_profiles.id', ondelete='CASCADE'), unique=True),
        sa.Column('plan', sa.String(50), nullable=False),
        sa.Column('status', sa.String(50), nullable=False),
        sa.Column('renew_at', sa.DateTime()),
        sa.Column('lead_allowance_monthly', sa.Integer),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('NOW()'))
    )

    # Jobs table
    op.create_table(
        'jobs',
        sa.Column('id', sa.String(36), primary_key=True, default=lambda: str(uuid.uuid4())),
        sa.Column('homeowner_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE')),
        sa.Column('trade', sa.String(100), nullable=False),
        sa.Column('description', sa.Text, nullable=False),
        sa.Column('address', sa.String(255), nullable=False),
        sa.Column('lat', sa.Float),
        sa.Column('lon', sa.Float),
        sa.Column('budget_min', sa.Float),
        sa.Column('budget_max', sa.Float),
        sa.Column('urgency', sa.String(50)),
        sa.Column('media', postgresql.ARRAY(sa.String())),
        sa.Column('status', sa.String(50), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('NOW()'))
    )

    # Create indexes
    op.create_index('idx_users_email', 'users', ['email'])
    op.create_index('idx_jobs_homeowner', 'jobs', ['homeowner_id'])
    op.create_index('idx_jobs_trade', 'jobs', ['trade'])
    op.create_index('idx_jobs_status', 'jobs', ['status'])
    op.create_index('idx_trader_profiles_user', 'trader_profiles', ['user_id'])
    op.create_index('idx_subscriptions_trader', 'subscriptions', ['trader_id'])
    op.create_index('idx_trader_profiles_trades', 'trader_profiles', ['trades'], postgresql_using='gin')
    op.create_index('idx_trader_profiles_service_areas', 'trader_profiles', ['service_areas'], postgresql_using='gin')

def downgrade():
    op.drop_table('subscriptions')
    op.drop_table('jobs')
    op.drop_table('trader_profiles')
    op.drop_table('users')