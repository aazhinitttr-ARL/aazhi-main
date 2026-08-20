from typing import Any

from pydantic import BaseModel


class DatasetSave(BaseModel):
    data: Any
