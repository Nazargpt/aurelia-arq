import asyncio

import pytest


@pytest.fixture(scope="session")
def run():
    """One event loop for the whole session: the Mongo client binds to the first loop it runs on."""
    loop = asyncio.new_event_loop()
    yield loop.run_until_complete
    loop.close()
