from django.db import models
from django.contrib.auth.models import User
# Create your models here.
class Profile(models.Model):
    user=models.OneToOneField(User,on_delete=models.CASCADE)
    role=models.CharField(max_length=10,choices=[("trainer","Тренер"),("client","клієнт")])
    age=models.IntegerField("Возраст")
    weight=models.FloatField("Вес")

class TrainerClient(models.Model):
    client=models.ForeignKey(Profile,on_delete=models.CASCADE,related_name="trainer_links")
    trainer=models.ForeignKey(Profile,on_delete=models.CASCADE,related_name="client_links")
    created_at=models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints=[
            models.UniqueConstraint(
                fields=["trainer","client"],
                name="unique_trainer_client"
            )
        ]
class Workout(models.Model):
    trainer=models.ForeignKey(Profile,on_delete=models.CASCADE,related_name="trainer_workout")
    client=models.ForeignKey(Profile,on_delete=models.CASCADE,related_name="client_workout")
    date=models.DateField()
    start_time=models.TimeField()
    end_time=models.TimeField()
class Exercise(models.Model):
    name=models.CharField(max_length=50)

class WorkoutExercise(models.Model):
    workout=models.ForeignKey(Workout,on_delete=models.CASCADE,related_name="workout")
    exercise=models.ForeignKey(Exercise,on_delete=models.CASCADE,related_name="exercise")
    sets=models.IntegerField()
    class Meta:
        constraints=[
            models.UniqueConstraint(
                fields=["workout","exercise"],
                name="unique_workout"
            ),
            models.CheckConstraint(
                        condition=models.Q(sets__gte=1),
                        name="workout_set_limit"
                    ),
        ]


class Result(models.Model):
    workout_exercise=models.ForeignKey(WorkoutExercise,on_delete=models.CASCADE,related_name="result_workout")
    set_num=models.IntegerField("підхід")
    weight=models.FloatField("Вага")
    repetitions=models.IntegerField("Кількість повторень")
    class Meta:
        constraints=[
            models.CheckConstraint(
                condition=models.Q(set_num__gte=1),
                name="set_limit"
            ),
            models.CheckConstraint(
                condition=models.Q(weight__gte=0),
                name="weight_limit"
            ),
            models.CheckConstraint(
                condition=models.Q(repetitions__gte=0),
                name="repetitions_limit"
            ),       
            models.UniqueConstraint(
                fields=["workout_exercise","set_num"],
                name="unique_result_set"
            )
        ]