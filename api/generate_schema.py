import sys
from sqlalchemy import create_mock_engine
from app.database import Base
from app.models import *

def dump(sql, *multiparams, **params):
    print(sql.compile(dialect=engine.dialect).string + ";")

engine = create_mock_engine('postgresql://', dump)
Base.metadata.create_all(engine, checkfirst=False)
