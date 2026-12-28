"""Read helpers that work on every supported content schema version."""

from __future__ import annotations

import sqlite3


def content_has_table(connection: sqlite3.Connection, table: str) -> bool:
    """Tell whether the active generation is recent enough to hold a table.

    A generation built by an older LockLearn stays active until the next dataset change,
    so a table added since then may be missing.
    """
    return (
        connection.execute(
            "SELECT 1 FROM content.sqlite_master WHERE type = 'table' AND name = ?", (table,)
        ).fetchone()
        is not None
    )


def own_term_clause(connection: sqlite3.Connection, facet: str, term: str) -> str:
    """Return the SQL that keeps the texts a facet names, or all of them if it names none.

    Language and script are enough to tell the two sides of a word apart. They are not
    when a question and its answer share a language: the Pack then names each text.
    """
    if not content_has_table(connection, "facet_terms"):
        return "1"
    named = f"SELECT 1 FROM content.facet_terms AS named WHERE named.facet_id = {facet}.facet_id"
    return f"(NOT EXISTS ({named}) OR EXISTS ({named} AND named.term_id = {term}.term_id))"
