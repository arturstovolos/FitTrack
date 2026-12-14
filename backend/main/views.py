from django.shortcuts import render,get_object_or_404
from rest_framework.views import APIView
from .serializers import ProfileSerializer
from rest_framework.response import Response
from .models import Profile,TrainerClient,Exercise,Result,Workout,WorkoutExercise
from .serializers import RegSerializer,ClientSerializer,TrainerClientSerializer,ExerciseSerializer,WorkoutSerializer,WorkoutExerciseSerializer,ResultSerializer
from rest_framework import status
from django.contrib.auth import authenticate 
from rest_framework.authtoken.models import Token
from rest_framework.permissions import IsAuthenticated
from .permissions import IsClient,IsTrainer,IsTrainerOrClient
# Create your views here.
class ProfileListView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        profiles=Profile.objects.all()
        serializer=ProfileSerializer(profiles,many=True) 
        return Response(serializer.data)

class MyProfileView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        user=request.user.profile
        serializer=ProfileSerializer(user)
        return Response(serializer.data)

class RegisterView(APIView):
    def post(self,request):
        serializer=RegSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message":"реєстрація успішна"},status=status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)
class LoginView(APIView):
    def post(self,request):
            username=request.data.get("username")
            password=request.data.get("password")
            user=authenticate(username=username,password=password)
            if user:
                token,create=Token.objects.get_or_create(user=user)
                return Response({"message":"успішнo","token":token.key},status=status.HTTP_200_OK)
            else:
                return Response(status=status.HTTP_400_BAD_REQUEST)
class TrainerView(APIView):
    permission_classes=[IsAuthenticated,IsTrainer]
    def get(self,request):
        return Response({"message":"Вітаємо, Тренере!"})
class ClientView(APIView):
    permission_classes=[IsAuthenticated,IsClient]
    def get(self,request):
        return Response({"message":"Вітаємо, Клієнте!"})
class LinkClientView(APIView):
    permission_classes=[IsAuthenticated,IsTrainer]
    def post(self, request):
        serializer = ClientSerializer(data=request.data)
        if serializer.is_valid():
            username = serializer.validated_data["username"]
            client = Profile.objects.get(user__username=username)
            check=TrainerClient.objects.filter(trainer=request.user.profile,client=client)
            if check.exists():
                return Response({"message":"клієнт вже доданий"},status=status.HTTP_400_BAD_REQUEST)
            else:
                TrainerClient.objects.create(
                trainer=request.user.profile,
                client=client
                )
                return Response(
                    {"message": "Клієнта успішно додано"},
                    status=status.HTTP_201_CREATED
                )
        else:
            return Response({"message":"Помилка даних"},status=status.HTTP_400_BAD_REQUEST)
class TrainerClientsView(APIView):
    permission_classes=[IsAuthenticated,IsTrainer]
    def get(self,request):
        check=TrainerClient.objects.filter(trainer=request.user.profile)
        serializer=TrainerClientSerializer(check,many=True)
        return Response(serializer.data)
class ExerciseView(APIView):
    def get_permissions(self):
        if self.request.method == "GET":
            return [IsAuthenticated(), IsTrainerOrClient()]
        return [IsAuthenticated(), IsTrainer()]
    def get(self,request):
        check=Exercise.objects.all()
        serializer=ExerciseSerializer(check,many=True)
        return Response(serializer.data)
    def post(self,request):
        serializer=ExerciseSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message":"Додано"},status=status.HTTP_201_CREATED)
        else:
            return Response({"message":"Помилка даних"},status=status.HTTP_400_BAD_REQUEST)
class WorkoutView(APIView):
    permission_classes=[IsAuthenticated,IsTrainer]
    def post(self,request):
        serializer=WorkoutSerializer(data=request.data)
        if serializer.is_valid():
            client=serializer.validated_data["client"]
            if TrainerClient.objects.filter(trainer=request.user.profile,client=client).exists():
                serializer.save(trainer=request.user.profile)
                return Response({"message":"Зв'язок знайдено та збережено"},status=status.HTTP_201_CREATED)
            else:
                return Response({"message":"Даного зв'язку немає"},status=status.HTTP_403_FORBIDDEN)
        else:
            return Response({"message":"Помилка даних"},status=status.HTTP_400_BAD_REQUEST)
class WorkoutExerciseView(APIView):
    permission_classes=[IsAuthenticated,IsTrainer]
    def post(self,request):
        serializer=WorkoutExerciseSerializer(data=request.data)
        if serializer.is_valid():
            workout=serializer.validated_data["workout"]
            if workout.trainer==request.user.profile:
                serializer.save()
                return Response({"message":"Вправу знайдено"},status=status.HTTP_201_CREATED)
            else:
                return Response({"message":"Даного зв'язку немає"},status=status.HTTP_403_FORBIDDEN)
        else:
            return Response({"message":"Помилка даних"},status=status.HTTP_400_BAD_REQUEST)
class ResultView(APIView):
    permission_classes=[IsAuthenticated,IsClient]
    def post(self,request):
        serializer=ResultSerializer(data=request.data)
        if serializer.is_valid():
            workout_exercise=serializer.validated_data["workout_exercise"]
            if workout_exercise.workout.client==request.user.profile:
                serializer.save()
                return Response({"message":"Результат збережено"},status=status.HTTP_201_CREATED)
            else:
                return Response({"message":"Даного зв'язку немає"},status=status.HTTP_403_FORBIDDEN)
        else:
            return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)
    def put(self,request,pk):
        result=get_object_or_404(Result,id=pk)
        if result.workout_exercise.workout.client==request.user.profile:
            serializer=ResultSerializer(result,data=request.data,partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response({"message":"Оновлення успішно"},status=status.HTTP_200_OK)
            else:
                return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)
        else: 
            return Response({"message":"Даного зв'язку немає"},status=status.HTTP_403_FORBIDDEN)
class ClientWorkoutView(APIView):
    permission_classes = [IsAuthenticated, IsClient]
    def get(self, request):
        workout=Workout.objects.filter(client=request.user.profile)
        serializer=WorkoutSerializer(workout,many=True)
        return Response(serializer.data)
class ClientWorkoutExerciseView(APIView):
    permission_classes=[IsAuthenticated,IsClient]
    def get(self,request,pk):
        workout=get_object_or_404(Workout,id=pk)
        if workout.client==request.user.profile:
            exercise=WorkoutExercise.objects.filter(workout=workout)
            serializer=WorkoutExerciseSerializer(exercise,many=True)
            return Response(serializer.data)
        else:
            return Response({"message":"Даного зв'язку немає"},status=status.HTTP_403_FORBIDDEN)
class ClientResultView(APIView):
    permission_classes=[IsAuthenticated,IsClient]
    def get(self,request,pk):
        workoutexercise=get_object_or_404(WorkoutExercise,id=pk)
        result=Result.objects.filter(workout_exercise=pk)
        if workoutexercise.workout.client==request.user.profile:
            serializer=ResultSerializer(result,many=True)
            return Response(serializer.data)
        else:
            return Response({"message":"Даного зв'язку немає"},status=status.HTTP_403_FORBIDDEN)
class TrainerClientResultView(APIView):
    permission_classes=[IsAuthenticated,IsTrainer]
    def get(self,request,pk):
        trainer_client=TrainerClient.objects.filter(trainer=request.user.profile,client=pk)
        if trainer_client.exists():
            result=Result.objects.filter(workout_exercise__workout__client=pk)
            serializer=ResultSerializer(result,many=True)
            return Response(serializer.data)
        else:
            return Response({"message":"Даного зв'язку немає"},status=status.HTTP_403_FORBIDDEN)
class TrainerWorkoutView(APIView):
    permission_classes=[IsAuthenticated,IsTrainer]
    def get(self,request):
        trainerworkout=Workout.objects.filter(trainer=request.user.profile)
        serializer=WorkoutSerializer(trainerworkout,many=True)
        return Response(serializer.data)
class TrainerWorkoutDetailView(APIView):
    permission_classes=[IsAuthenticated,IsTrainer]
    def get(self,request,pk):
        workout=Workout.objects.filter(trainer=request.user.profile,id=pk)
        if workout.exists():
            workout=workout.first()
            workoutexercise=WorkoutExercise.objects.filter(workout=workout)
            serializer=WorkoutExerciseSerializer(workoutexercise,many=True)
            return Response(serializer.data)
        else:
            return Response({"message":"Даного зв'язку немає"},status=status.HTTP_403_FORBIDDEN)
class TrainerWorkoutResultView(APIView):
    permission_classes = [IsAuthenticated, IsTrainer]
    def get(self, request, pk):
        workout = get_object_or_404(Workout,id=pk,trainer=request.user.profile)
        workoutexercises = WorkoutExercise.objects.filter(workout=workout)
        results = Result.objects.filter(workout_exercise__in=workoutexercises)
        serializer = ResultSerializer(results, many=True)
        return Response(serializer.data)