import json
import logging

logger = logging.getLogger()
logger.setLevel(logging.INFO)


def handler(event, context):
    logger.info("Received event: %s", json.dumps(event))
    message = event.get("result", {}).get("message", "Hello")
    return {
        "message": f"{message}, and hello from Lambda!",
        "input": event,
    }
