from typing import Union
from datetime import datetime, timezone

from sqlalchemy import String, DateTime
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base
from app.json_type import JSONText


class Dataset(Base):
    __tablename__ = "datasets"

    key: Mapped[str] = mapped_column(String, primary_key=True)
    data: Mapped[Union[dict, list]] = mapped_column(JSONText, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
