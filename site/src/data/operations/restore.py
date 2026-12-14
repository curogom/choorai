import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

copy_backup = False
expected = [(1, "alpha"), (2, "beta")]

with TemporaryDirectory() as folder:
    path = Path(folder) / "practice.db"
    with closing(sqlite3.connect(":memory:")) as source:
        source.execute("CREATE TABLE notes(id INTEGER PRIMARY KEY, title TEXT)")
        source.executemany("INSERT INTO notes VALUES (?, ?)", expected)
        source.commit()
        with closing(sqlite3.connect(path)) as backup:
            source.backup(backup)
        source.execute("DELETE FROM notes")
        source.commit()
        print("After deletion:", source.execute("SELECT count(*) FROM notes").fetchone()[0])
        if copy_backup:
            with closing(sqlite3.connect(path)) as backup:
                backup.backup(source)
        rows = source.execute("SELECT id, title FROM notes ORDER BY id").fetchall()
        print("Restored:", len(rows))
        print("VERIFIED" if rows == expected else "CHECK BACKUP")
