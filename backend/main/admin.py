from django.contrib import admin
from .models import Profile,Workout,WorkoutExercise,TrainerClient,Result,Exercise
# Register your models here.
admin.site.register(Profile)
admin.site.register(Workout)
admin.site.register(WorkoutExercise)
admin.site.register(TrainerClient)
admin.site.register(Result)
admin.site.register(Exercise)