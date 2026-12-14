from django.urls import path
from .views import TrainerWorkoutResultView,ProfileListView,RegisterView,LoginView,TrainerView,ClientView,LinkClientView,TrainerClientsView,ExerciseView,WorkoutView,WorkoutExerciseView,ResultView,ClientWorkoutView,ClientWorkoutExerciseView,MyProfileView,ClientResultView,TrainerClientResultView,TrainerWorkoutView,TrainerWorkoutDetailView
urlpatterns = [
    path('profiles/', ProfileListView.as_view(),name='profile-list'),
    path('register/', RegisterView.as_view(),name='register'),
    path('login/', LoginView.as_view(),name='login'),
    path('client/', ClientView.as_view(),name='client'),
    path('trainer/', TrainerView.as_view(),name='trainer'),
    path('link-client/', LinkClientView.as_view(),name='link-client'),
    path('trainer-clients/', TrainerClientsView.as_view(),name='trainer-clients'),
    path('exercises/', ExerciseView.as_view(),name='exercises'),
    path('workout/', WorkoutView.as_view(),name='workout'),
    path('workoutexercise/', WorkoutExerciseView.as_view(),name='workoutexercise'),
    path('result/', ResultView.as_view(),name='result'),
    path('result/<int:pk>/', ResultView.as_view(),name='result-detail'),
    path('client-workout/', ClientWorkoutView.as_view(),name='client-workout'),
    path('client-workout/<int:pk>/exercises/', ClientWorkoutExerciseView.as_view(),name='client-workout-exercises'),
    path('client-result/<int:pk>/', ClientResultView.as_view(),name='client-result'),
    path('trainer-client/<int:pk>/results/', TrainerClientResultView.as_view(),name='trainer-client-results'),
    path('trainer-workouts/', TrainerWorkoutView.as_view(), name='trainer-workouts'),
    path('trainer-workout/<int:pk>/', TrainerWorkoutDetailView.as_view(), name='trainer-workout-detail'),
    path('my-profile/', MyProfileView.as_view(), name='my-profile'),
    path('trainer-workout/<int:pk>/results/',TrainerWorkoutResultView.as_view(),name='trainer-workout-results'),
]
