import os
import logging
from pymongo import MongoClient

logger = logging.getLogger(__name__)

MONGO_HOST = os.environ.get("MONGO_HOST", "localhost")
MONGO_PORT = os.environ.get("MONGO_PORT", "27017")
db = MongoClient(f"mongodb://{MONGO_HOST}:{MONGO_PORT}")["test_db"]


class ValidationError(Exception):
    pass


class TodoRepository:
    def __init__(self, collection=None):
        self.collection = collection or db.todos

    def list_todos(self, limit=100):
        cursor = self.collection.find({}).limit(limit)
        return [{**doc, "_id": str(doc["_id"])} for doc in cursor]

    def insert_todo(self, todo_data):
        result = self.collection.insert_one(todo_data)
        todo_data["_id"] = str(result.inserted_id)
        return todo_data


class TodoService:
    def __init__(self, repository=None):
        self.repository = repository or TodoRepository()

    def get_todos(self, limit=100):
        return self.repository.list_todos(limit=limit)

    def create_todo(self, raw_data):
        description = self._validate(raw_data)
        return self.repository.insert_todo({"description": description})

    @staticmethod
    def _validate(raw_data):
        if not isinstance(raw_data, dict):
            raise ValidationError("Request body must be a JSON object.")

        dangerous_keys = [k for k in raw_data if isinstance(k, str) and k.startswith("$")]
        if dangerous_keys:
            raise ValidationError(f"Invalid keys: {', '.join(dangerous_keys)}. Keys starting with '$' are not allowed.")

        description = raw_data.get("description")
        if description is None:
            raise ValidationError("'description' field is required.")
        if not isinstance(description, str):
            raise ValidationError("'description' must be a string.")

        description = description.strip()
        if not description:
            raise ValidationError("'description' must not be empty.")

        return description
