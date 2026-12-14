from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile,TrainerClient,Exercise,Workout,WorkoutExercise,Result
class ProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    class Meta:
        model = Profile
        fields = ["id", "username", "role", "age", "weight"]

class RegSerializer(serializers.ModelSerializer):
    role=serializers.ChoiceField(choices=[("trainer","Тренер"),("client","клієнт")])
    age=serializers.IntegerField()
    weight=serializers.FloatField()
    password=serializers.CharField(write_only=True)
    class Meta:
        model=User
        fields=["username","password","role","age","weight"]
    def create(self, validated_data):
        role=validated_data.pop("role")
        age=validated_data.pop("age")
        weight=validated_data.pop("weight")
        user=User.objects.create_user(**validated_data)
        Profile.objects.create(user=user,age=age,weight=weight,role=role)
        return user

class ClientSerializer(serializers.Serializer):
    username=serializers.CharField()
    def validate_username(self,value):
        check=Profile.objects.filter(user__username=value,role="client")
        if check.exists():
            return value
        else:
            raise serializers.ValidationError("Користувача не знайдено або він не є клієнтом")
class TrainerClientSerializer(serializers.ModelSerializer):
    client_name=serializers.CharField(source='client.user.username')
    class Meta:
        model=TrainerClient
        fields=["id","client","client_name"]
class ExerciseSerializer(serializers.ModelSerializer):
    class Meta:
        model=Exercise
        fields=["id","name"]
class WorkoutSerializer(serializers.ModelSerializer):
    client_name=serializers.CharField(source='client.user.username',read_only=True)
    trainer_name=serializers.CharField(source='trainer.user.username',read_only=True)
    class Meta:
        model=Workout
        fields=["id","client","date","start_time","end_time","client_name","trainer_name"]
class WorkoutExerciseSerializer(serializers.ModelSerializer):
    class Meta:
        model=WorkoutExercise
        fields=["id","workout","exercise","sets"]

class ResultSerializer(serializers.ModelSerializer):
    exercise_name = serializers.CharField(source='workout_exercise.exercise.name',read_only=True)
    workout = serializers.IntegerField(source='workout_exercise.workout.id',read_only=True)
    def validate_set_num(self,value):
        workout_exercise_id=self.initial_data.get("workout_exercise")
        if workout_exercise_id:
            workout_exercise=WorkoutExercise.objects.get(id=workout_exercise_id)
        else:
            workout_exercise=self.instance.workout_exercise
        if value>workout_exercise.sets:
            raise serializers.ValidationError("Підходів більше, ніж зазначено")
        return value
    class Meta:
        model=Result
        fields = ["id","workout_exercise","exercise_name","set_num","weight","repetitions","workout"]
