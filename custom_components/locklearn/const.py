"""Constants for LockLearn."""

DOMAIN = "locklearn"
INTEGRATION_VERSION = "1.0.0-beta.4"
FRONTEND_PROTOCOL_VERSION = 3
CONFIG_ENTRY_VERSION = 1
DB_SCHEMA_VERSION = 10
CONTENT_SCHEMA_VERSION = 3
SUPPORTED_CONTENT_SCHEMA_VERSIONS = frozenset({1, 2, CONTENT_SCHEMA_VERSION})

DATA_RUNTIME = "runtime"
DATA_STATIC_REGISTERED = "static_registered"
PANEL_URL_PATH = "locklearn"
PANEL_COMPONENT_NAME = "locklearn-panel"
STATIC_URL_PATH = "/locklearn_static"
APP_URL_PATH = "/locklearn_app"

# Pictures in frontend/pictograms/, shown in "Sources & Licences" (ADR-0066).
PICTOGRAM_SOURCE = {
    "source_id": "mulberry:symbols",
    "name": "Mulberry Symbols",
    "url": "https://mulberrysymbols.org/",
    "release": "3.6.1",
    "license_id": "CC-BY-SA-4.0",
    "license_url": "https://creativecommons.org/licenses/by-sa/4.0/",
    "attribution": "Mulberry Symbols, © Steve Lee — CC BY-SA 4.0",
    "modified": True,
    "picture_count": 304,
}

CONF_CREATE_PERSONAL_PROFILE = "create_personal_profile"
CONF_UI_LANGUAGE = "ui_language"
CONF_UNINSTALL_DATA_POLICY = "uninstall_data_policy"
CONF_RESTORE_SNAPSHOT = "restore_snapshot"
CONF_PURGE_CONTENT_CACHE = "purge_content_cache"
DEFAULT_UI_LANGUAGE = "en"
SUPPORTED_UI_LANGUAGES = ("en", "fr")

DEFAULT_UNINSTALL_DATA_POLICY = "keep_user_data"

# Reserved for content its owner may study but not share (ADR-0070).
PRIVATE_DATASET_PREFIX = "private:"


def is_private_dataset(dataset_id: str) -> bool:
    """Tell whether an id is reserved for content that must never be shared."""
    return dataset_id.startswith(PRIVATE_DATASET_PREFIX)


# Review modes where the answer was checked by LockLearn. Every place that counts,
# replays or trusts verified answers uses these lists.
VERIFIED_QUIZ_MODES = (
    "verified_mcq",
    "verified_free_text",
    "verified_cloze",
    "verified_exercise",
)
VERIFIED_RETRIEVAL_MODES = (*VERIFIED_QUIZ_MODES, "exam_retrieval")
GRADED_RESULTS = ("correct", "partial", "wrong", "idk")


def sql_texts(values: tuple[str, ...]) -> str:
    """Write constants of this module as a SQL list. Never use it with outside data."""
    return ", ".join(f"'{value}'" for value in values)
