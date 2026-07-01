import logging

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from pymongo.errors import PyMongoError

from .services import TodoService, ValidationError

logger = logging.getLogger(__name__)

todo_service = TodoService()


class TodoListView(APIView):

    def get(self, request):
        try:
            todos = todo_service.get_todos()
            return Response(todos, status=status.HTTP_200_OK)
        except PyMongoError:
            logger.exception("MongoDB error while fetching todos")
            return Response(
                {"error": "Unable to fetch todos. Please try again later."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def post(self, request):
        try:
            todo = todo_service.create_todo(request.data)
            return Response(todo, status=status.HTTP_201_CREATED)
        except ValidationError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except PyMongoError:
            logger.exception("MongoDB error while creating todo")
            return Response(
                {"error": "Unable to create todo. Please try again later."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
