import json
import redis


class RedisJobConsumer:
    def __init__(self, redis_url: str, queue_name: str):
        self.client = redis.Redis.from_url(redis_url, decode_responses=True)
        self.queue_name = queue_name

    def pop_job(self, timeout: int = 5) -> dict | None:
        item = self.client.blpop(self.queue_name, timeout=timeout)
        if item is None:
            return None

        _, payload = item
        return json.loads(payload)