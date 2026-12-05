"""
Order code generation: TO-XXXXXX format with non-guessable random codes.
"""

import secrets
import string
from sqlalchemy import select
from .models import orders

# Characters excluding confusing ones: no 0, O, 1, I
SAFE_CHARS = "".join(c for c in string.ascii_uppercase + string.digits if c not in "0O1I")


def generate_order_code(conn, max_attempts=10) -> str:
    """
    Generate a unique order code in format TO-XXXXXX.
    
    Args:
        conn: Database connection
        max_attempts: Maximum attempts to find a unique code
    
    Returns:
        Unique order code string
    
    Raises:
        RuntimeError: If unable to generate unique code after max_attempts
    """
    for _ in range(max_attempts):
        # Generate 6 random characters
        code_suffix = "".join(secrets.choice(SAFE_CHARS) for _ in range(6))
        code = f"TO-{code_suffix}"
        
        # Check uniqueness
        result = conn.execute(
            select(orders.c.id).where(orders.c.order_code == code)
        ).first()
        
        if result is None:
            return code
    
    raise RuntimeError(f"Failed to generate unique order code after {max_attempts} attempts")
