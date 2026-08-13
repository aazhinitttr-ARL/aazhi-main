import json

from sqlalchemy import Text, TypeDecorator


class JSONText(TypeDecorator):
    """Stores JSON as NVARCHAR(MAX) text — works on MSSQL, SQLite, and Postgres."""

    impl = Text
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is not None:
            return json.dumps(value)
        return None

    def process_result_value(self, value, dialect):
        if value is not None:
            return json.loads(value)
        return None
