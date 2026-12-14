import './App.css'
import { useState, useEffect } from 'react'
function App() {
  const [selectedClientResultWorkout, setSelectedClientResultWorkout] = useState(null)
  const [clientWorkouts, setClientWorkouts] = useState([])
  const [selectedResultWorkout, setSelectedResultWorkout] = useState(null)
  const [workoutResults, setWorkoutResults] = useState([])
  const [clients, setClients] = useState([])
  const [selectedClient, setSelectedClient] = useState(null)
  const [clientResults, setClientResults] = useState([])
  const[workouts,setWorkouts]=useState([])
  const[selectedWorkout,setSelectedWorkout]=useState(null)
  const[workoutExercises, setWorkoutExercises]=useState([])
  const[exercises,setExercises]=useState([])
  const[isLoggedIn,setIsLoggenIn]=useState(localStorage.getItem('token')!==null)
  const[page,setPage]=useState('Головна')
  const[profile,setProfile]=useState(null)
  const[showRegister,setShowRegister]=useState(false)
  const[authPage,setAuthPage]=useState('login')
  const[notification,setNotification]=useState({
    text:'',
    type:''
  })

useEffect(() => {
  setSelectedResultWorkout(null)
  setWorkoutResults([])
  if (!selectedClient) {
    setClientWorkouts([])
    return
  }
  const token = localStorage.getItem('token')

  fetch('http://127.0.0.1:8000/api/trainer-workouts/', {
    headers: { 'Authorization': `Token ${token}` }
  })
    .then(response => {
      if (!response.ok) throw new Error('Не вдалося завантажити тренування')
      return response.json()
    })
    .then(data => {
      const filtered = data.filter(
        workout => workout.client === selectedClient.client
      )
      setClientWorkouts(filtered)
    })
    .catch(error => showNotification(error.message, 'error'))
}, [selectedClient])


useEffect(() => {
  if (!selectedResultWorkout) {
    setWorkoutResults([])
    return
  }
  const token = localStorage.getItem('token')
  fetch(`http://127.0.0.1:8000/api/trainer-workout/${selectedResultWorkout.id}/results/`, {
    headers: { 'Authorization': `Token ${token}` }
  })
    .then(response => {
      if (!response.ok) throw new Error('Не вдалося завантажити результати')
      return response.json()
    })
    .then(data => {
      console.log('Результаты тренировки:', data)
      setWorkoutResults(data)
    })
    .catch(error => showNotification(error.message, 'error'))
}, [selectedResultWorkout])


useEffect(() => {
  if (!isLoggedIn || !profile || profile.role !== 'client' || workouts.length === 0) {
    setClientResults([])
    return
  }
  const token = localStorage.getItem('token')
  async function loadResults() {
    try {
      const allResults = await Promise.all(
        workouts.map(async workout => {
          const response = await fetch(
            `http://127.0.0.1:8000/api/client-workout/${workout.id}/exercises/`,
            {
              headers: { 'Authorization': `Token ${token}` }
            }
          )
          if (!response.ok) throw new Error('Не вдалося завантажити вправи')
          const exercises = await response.json()
          const results = await Promise.all(
            exercises.map(async item => {
              const resultResponse = await fetch(
                `http://127.0.0.1:8000/api/client-result/${item.id}/`,
                {
                  headers: { 'Authorization': `Token ${token}` }
                }
              )
              if (!resultResponse.ok) throw new Error('Не вдалося завантажити результати')
              return resultResponse.json()
            })
          )
          return results.flat()
        })
      )
      setClientResults(allResults.flat())
    } catch (error) {
      showNotification(error.message, 'error')
    }
  }
  loadResults()
}, [isLoggedIn, profile, workouts])



useEffect(() => {
    if (!isLoggedIn || !profile || profile.role !== 'trainer') {
        setClients([])
        return
    }
    const token = localStorage.getItem('token')
    fetch('http://127.0.0.1:8000/api/trainer-clients/', {
        headers: {
            'Authorization': `Token ${token}`
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Не вдалося завантажити клієнтів')
        }
        return response.json()
    })
    .then(data => {
        console.log('Клиенты тренера:', data)
        setClients(data)
    })
    .catch(error => {
        showNotification(error.message, 'error')
    })
}, [isLoggedIn, profile])


useEffect(()=>{
  if (!isLoggedIn || !profile){
    setWorkouts([])
    return
  }
  const token= localStorage.getItem('token')
  if(profile.role=='client')
  {
    fetch('http://127.0.0.1:8000/api/client-workout/',{ headers: {'Authorization':`Token ${token}`}})
     .then(response=>
  {
    if(!response.ok)
    {
      throw new Error('Не вдалося завантажити профіль')
    }
    return response.json()
  })
  .then(data=>{
    setWorkouts(data)
  })
  .catch(error => {
  showNotification(error.message, 'error')
  })
  }
  else
  {
    fetch('http://127.0.0.1:8000/api/trainer-workouts/',{ headers: {'Authorization':`Token ${token}`}})
     .then(response=>
  {
    if(!response.ok)
    {
      throw new Error('Не вдалося завантажити профіль')
    }
    return response.json()
  })
  .then(data=>{
    setWorkouts(data)
  })
  .catch(error => {
  showNotification(error.message, 'error')
  })
  }
},[isLoggedIn,profile])



useEffect(()=>{
  if (!isLoggedIn){
  setProfile(null)
  return
  }
  const token = localStorage.getItem('token')
  fetch('http://127.0.0.1:8000/api/my-profile/', {
  headers: {'Authorization':`Token ${token}`} })
  .then(response => 
  {
  if (!response.ok) 
  {
  throw new Error('Не вдалося завантажити профіль')
  }
  return response.json()
  })
  .then(data => {
  setProfile(data)
  })
  .catch(error => {
  showNotification(error.message, 'error')
  })
}, [isLoggedIn])

useEffect(() => {
if (!isLoggedIn) {
setExercises([])
return
}
const token = localStorage.getItem('token')
fetch('http://127.0.0.1:8000/api/exercises/', {
headers: {
'Authorization':`Token ${token}`}})
.then(response => {
if (!response.ok) 
{
throw new Error('Не вдалося завантажити вправи')
}
return response.json()
})
.then(data => {
setExercises(data)
console.log(data)
})
.catch(error => {
showNotification(error.message, 'error')
})
}, [isLoggedIn])

  function handleLogout(){
    localStorage.removeItem('token')
    setIsLoggenIn(false)
    showNotification('Ви вийшли з акаунта','success')
  }
  function showNotification(text, type){
    setNotification({
      text:text,
      type:type
    })
    setTimeout(()=>{
      setNotification({
        text:'',
        type:''
      })
    }, 3000)
    }

function handleLogin(event){
  event.preventDefault()
  const username = event.target.username.value
  const password = event.target.password.value
  fetch('http://127.0.0.1:8000/api/login/', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      username: username,
      password: password
    })
  })
  .then(response => { if (!response.ok){throw new Error('Невірний логін або пароль')}
    return response.json()
  })

  .then(data => {localStorage.setItem('token', data.token)
    showNotification('Вхід успішний!', 'success')
    setShowRegister(false)
    setIsLoggenIn(true)
  })
  .catch(error => {
    showNotification(error.message, 'error')
  })
}
  function handleRegister(event){
    event.preventDefault()
    const username=event.target.username.value
    const password=event.target.password.value
    const role=event.target.role.value
    const age=event.target.age.value
    const weight=event.target.weight.value
    const repeatPassword=event.target.repeatPassword.value
    if (password !==repeatPassword){
      showNotification('Паролі не збігаються','error')
      return 
    }
    fetch('http://127.0.0.1:8000/api/register/',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({
      username:username,
      password:password,
      role:role,
      age:age,
      weight:weight,
    })
  })
  .then(response => response.json().then(data => ({
  ok: response.ok,
  data: data
})))
.then(result => {
  if (result.ok) {
    showNotification('Реєстрація успішна!', 'success')
    setAuthPage('login')
  } else {
    showNotification('Помилка реєстрації', 'error')
  }
})}



async function handleOpenWorkout(workout) {
  setSelectedWorkout(workout)
  setWorkoutExercises([])
  const token = localStorage.getItem('token')
  try {
    let response
    if (profile.role === 'client') {
      response = await fetch(`http://127.0.0.1:8000/api/client-workout/${workout.id}/exercises/`, {
        headers: { 'Authorization': `Token ${token}` }
      })
    } else {
      response = await fetch(`http://127.0.0.1:8000/api/trainer-workout/${workout.id}/`, {
        headers: { 'Authorization': `Token ${token}` }
      })
    }
    if (!response.ok) throw new Error('Не вдалося завантажити вправи')
    const data = await response.json()
    if (profile.role === 'client') {
      const exercisesWithResults = await Promise.all(
        data.map(async item => {
          const resultResponse = await fetch(`http://127.0.0.1:8000/api/client-result/${item.id}/`, {
            headers: { 'Authorization': `Token ${token}` }
          })
          if (!resultResponse.ok) throw new Error('Не вдалося завантажити результати')
          const results = await resultResponse.json()
          return { ...item, results }
        })
      )
      setWorkoutExercises(exercisesWithResults)
    } else {
      setWorkoutExercises(data)
    }
  } catch (error) {
    showNotification(error.message, 'error')
  }
}

function getExerciseProgress(exerciseName) {
  return workouts
    .map(workout => {
      const results = clientResults.filter(
        result =>
          result.workout === workout.id &&
          result.exercise_name === exerciseName
      )
      if (results.length === 0) return null

      const validResults = results.filter(
        result =>
          Number(result.repetitions) >= 1 &&
          Number(result.repetitions) <= 10 &&
          Number(result.weight) > 0
      )
      if (validResults.length === 0) return null

      const max1RM = Math.max(
        ...validResults.map(result =>
          Number(result.weight) *
          (1 + Number(result.repetitions) / 30)
        )
      )
      return {
        date: workout.date,
        workoutId: workout.id,
        maxWeight: Math.max(...results.map(r => Number(r.weight))),
        maxRepetitions: Math.max(...results.map(r => Number(r.repetitions))),
        max1RM: Number(max1RM.toFixed(1))
      }
    })
    .filter(Boolean)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
}

return(
  <>
<header>
    <h1>FitTrack</h1>
    <div className='Register'>{isLoggedIn ? (<>
    <h1 onClick={()=>setPage('Профіль')}>Мій профіль</h1>
    <button onClick={handleLogout}>Вийти</button></>) 
    :(<h1 onClick={()=> {setAuthPage('login')
      setShowRegister(true)}}>Реєстрація</h1>
  )}
</div>
  </header>
<div className='Layout'>
<aside>
<h2>Меню</h2>
{
profile && profile.role ==='client' &&( 
<>
<p onClick={()=> setPage('Головна')} className={page==='Головна' ? 'Active' :''}>Головна</p>
<p onClick={()=> setPage('Мої тренування')} className={page==='Мої тренування' ? 'Active' :''}>Мої тренування</p>
<p onClick={()=> setPage('Вправи')} className={page==='Вправи' ? 'Active' :''}>Вправи</p>
<p onClick={()=> setPage('Результати')} className={page==='Результати' ? 'Active' :''}>Результати</p>
<p onClick={()=> setPage('Профіль')} className={page==='Профіль' ? 'Active' :''}>Профіль</p>
</>
)
}
{
profile && profile.role ==='trainer' &&( 
<>
<p onClick={()=> setPage('Головна')} className={page==='Головна' ? 'Active' :''}>Головна</p>
<p onClick={()=> setPage('Мої тренування')} className={page==='Мої тренування' ? 'Active' :''}>Мої тренування</p>
<p onClick={()=> setPage('Вправи')} className={page==='Вправи' ? 'Active' :''}>Вправи</p>
<p onClick={()=> setPage('Результати')} className={page==='Результати' ? 'Active' :''}>Результати</p>
<p onClick={()=> setPage('Профіль')} className={page==='Профіль' ? 'Active' :''}>Профіль</p>
</>
)
}
</aside>
<main>
{
page === 'Головна' && (
<div className="Home">
<h1>Вітаємо у FitTrack!</h1>
<p>Відстежуйте свої тренування та спортивний прогрес.</p>

  <div className="Cards">
    <div className="Card">
      <h2 onClick={()=> setPage('Мої тренування')}>Мої тренування</h2>
    </div>

    <div className="Card">
      <h2 onClick={()=> setPage('Вправи')}>Мої вправи</h2>
    </div>

    <div className="Card">
      <h2 onClick={()=> setPage('Результати')}>Мій прогрес</h2>
    </div>
  </div>
</div>
)
}
{page === 'Вправи' && (
  <div className='Exercises'>
    <h1>Бібліотека вправ</h1>
    {profile?.role === 'trainer' && (
      <form onSubmit={async (e) => {
        e.preventDefault()
        const form = e.currentTarget
        const token = localStorage.getItem('token')
        try {
          const response = await fetch('http://127.0.0.1:8000/api/exercises/', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Token ${token}`
            },
            body: JSON.stringify({ name: form.name.value.trim() })
          })
          const result = await response.json()
          if (!response.ok) {
            showNotification(result.message || 'Помилка додавання вправи', 'error')
            return
          }
          showNotification('Вправу додано!', 'success')
          form.reset()
          const refresh = await fetch('http://127.0.0.1:8000/api/exercises/', {
            headers: { 'Authorization': `Token ${token}` }
          })
          if (refresh.ok) setExercises(await refresh.json())
        } catch {
          showNotification('Помилка з’єднання із сервером', 'error')
        }
      }}>
        <h2>Додати нову вправу</h2>
        <label>Назва вправи</label>
        <input type='text' name='name' maxLength='50' required />
        <button type='submit'>Додати вправу</button>
      </form>
    )}
    {exercises.map(exercise => (
      <div className='ExerciseCard' key={exercise.id}>
        <p>{exercise.name}</p>
      </div>
    ))}
  </div>
)}





{page === 'Мої тренування' && (
  <div className='Workouts'>
    <h1>Мої тренування</h1>
    {profile?.role === 'trainer' && (
      <div className='AddClient'>
        <h2>Додати нового клієнта</h2>
        <form onSubmit={async (e) => {
          e.preventDefault()
          const form = e.currentTarget
          const token = localStorage.getItem('token')
          try {
            const response = await fetch('http://127.0.0.1:8000/api/link-client/', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Token ${token}`
              },
              body: JSON.stringify({ username: form.username.value.trim() })
            })
            const result = await response.json()
            if (!response.ok) {
              showNotification(result.message || 'Помилка додавання клієнта', 'error')
              return
            }
            showNotification('Клієнта додано!', 'success')
            form.reset()
            const refresh = await fetch('http://127.0.0.1:8000/api/trainer-clients/', {
              headers: { 'Authorization': `Token ${token}` }
            })
            if (refresh.ok) setClients(await refresh.json())
          } catch {
            showNotification('Помилка з’єднання із сервером', 'error')
          }
        }}>
          <label>Логін клієнта</label>
          <input type='text' name='username' required />
          <button type='submit'>Знайти та додати</button>
        </form>
      </div>
    )}
    {profile?.role === 'trainer' && (
      <div className='CreateWorkout'>
        <h2>Створити тренування</h2>
        <form onSubmit={async (e) => {
          e.preventDefault()
          const form = e.currentTarget
          const data = {
            client: Number(form.client.value),
            date: form.date.value,
            start_time: form.start_time.value,
            end_time: form.end_time.value
          }
          const token = localStorage.getItem('token')
          try {
            const response = await fetch('http://127.0.0.1:8000/api/workout/', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Token ${token}`
              },
              body: JSON.stringify(data)
            })
            const result = await response.json()
            if (!response.ok) {
              showNotification(result.message || 'Помилка створення тренування', 'error')
              return
            }
            showNotification('Тренування створено!', 'success')
            form.reset()
            const refresh = await fetch('http://127.0.0.1:8000/api/trainer-workouts/', {
              headers: { 'Authorization': `Token ${token}` }
            })
            if (refresh.ok) setWorkouts(await refresh.json())
          } catch {
            showNotification('Помилка з’єднання із сервером', 'error')
          }
        }}>
          <label>Клієнт</label>
          <select name='client' required>
            <option value=''>Оберіть клієнта</option>
            {clients.map(client => (
              <option key={client.id} value={client.client}>{client.client_name}</option>
            ))}
          </select>
          <label>Дата</label>
          <input type='date' name='date' required />
          <label>Початок</label>
          <input type='time' name='start_time' required />
          <label>Закінчення</label>
          <input type='time' name='end_time' required />
          <button type='submit'>Створити тренування</button>
        </form>
      </div>
    )}
    {selectedWorkout === null ? (
      <div>
        <h2>{profile?.role === 'trainer' ? 'Створені тренування' : 'Мої тренування'}</h2>
        {workouts.length > 0 ? (
          workouts.map(workout => (
            <div className='WorkoutCard' key={workout.id} onClick={() => handleOpenWorkout(workout)}>
              <h3>Тренування №{workout.id}</h3>
              {profile?.role === 'trainer' && <p>Клієнт: {workout.client_name}</p>}
              {profile?.role === 'client' && <p>Тренер: {workout.trainer_name}</p>}
              <p>Дата: {workout.date}</p>
              <p>Час: {workout.start_time} - {workout.end_time}</p>
            </div>
          ))
        ) : (
          <p>Тренувань поки немає</p>
        )}
      </div>
    ) : (
      <div>
        <button onClick={() => setSelectedWorkout(null)}>Назад</button>
        <h2>Тренування №{selectedWorkout.id}</h2>
        {profile?.role === 'trainer' && (
          <form onSubmit={async (e) => {
            e.preventDefault()
            const form = e.currentTarget
            const data = {
              workout: selectedWorkout.id,
              exercise: Number(form.exercise.value),
              sets: Number(form.sets.value)
            }
            const token = localStorage.getItem('token')
            try {
              const response = await fetch('http://127.0.0.1:8000/api/workoutexercise/', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Token ${token}`
                },
                body: JSON.stringify(data)
              })
              const result = await response.json()
              if (!response.ok) {
                showNotification(result.message || 'Помилка додавання вправи', 'error')
                return
              }
              showNotification('Вправу додано!', 'success')
              form.reset()
              const refresh = await fetch(`http://127.0.0.1:8000/api/trainer-workout/${selectedWorkout.id}/`, {
                headers: { 'Authorization': `Token ${token}` }
              })
              if (refresh.ok) setWorkoutExercises(await refresh.json())
            } catch {
              showNotification('Помилка з’єднання із сервером', 'error')
            }
          }}>
            <h3>Додати вправу</h3>
            <label>Вправа</label>
            <select name='exercise' required>
              <option value=''>Оберіть вправу</option>
              {exercises.map(exercise => (
                <option key={exercise.id} value={exercise.id}>{exercise.name}</option>
              ))}
            </select>
            <label>Кількість підходів</label>
            <input type='number' name='sets' min='1' required />
            <button type='submit'>Додати вправу</button>
          </form>
        )}
        {workoutExercises.length > 0 ? (
          workoutExercises.map(item => (
            <div className='WorkoutCard' key={item.id}>
              <h3>{exercises.find(ex => ex.id === item.exercise)?.name || `Вправа №${item.exercise}`}</h3>
              <p>Кількість підходів: {item.sets}</p>
              {profile?.role === 'client' ? (
                Array.from({ length: item.sets }, (_, index) => {
                  const setNum = index + 1
                  const result = item.results?.find(r => r.set_num === setNum)
                  return (
                    <form key={setNum} onSubmit={async (e) => {
                      e.preventDefault()
                      const form = e.currentTarget
                      const token = localStorage.getItem('token')
                      const data = {
                        weight: Number(form.weight.value),
                        repetitions: Number(form.repetitions.value)
                      }
                      try {
                        const response = await fetch(
                          result
                            ? `http://127.0.0.1:8000/api/result/${result.id}/`
                            : 'http://127.0.0.1:8000/api/result/',
                          {
                            method: result ? 'PUT' : 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              'Authorization': `Token ${token}`
                            },
                            body: JSON.stringify(
                              result
                                ? data
                                : { ...data, workout_exercise: item.id, set_num: setNum }
                            )
                          }
                        )
                        const responseData = await response.json()
                        if (!response.ok) {
                          showNotification(
                            responseData.message || JSON.stringify(responseData),
                            'error'
                          )
                          return
                        }
                        const refresh = await fetch(
                          `http://127.0.0.1:8000/api/client-result/${item.id}/`,
                          {
                            headers: { 'Authorization': `Token ${token}` }
                          }
                        )
                        if (!refresh.ok) throw new Error('Не вдалося оновити результати')
                        const results = await refresh.json()
                        setWorkoutExercises(prev =>
                          prev.map(ex => ex.id === item.id ? { ...ex, results } : ex)
                        )
                        showNotification('Підхід збережено!', 'success')
                      } catch {
                        showNotification('Помилка з’єднання із сервером', 'error')
                      }
                    }}>
                      <h4>Підхід №{setNum}</h4>
                      <label>Вага (кг)</label>
                      <input
                        type='number'
                        name='weight'
                        min='0'
                        step='0.1'
                        defaultValue={result?.weight ?? ''}
                        required
                      />
                      <label>Повторення</label>
                      <input
                        type='number'
                        name='repetitions'
                        min='0'
                        defaultValue={result?.repetitions ?? ''}
                        required
                      />
                      <button type='submit'>
                        {result ? 'Оновити результат' : 'Зберегти результат'}
                      </button>
                    </form>
                  )
                })) 
                : null}
            </div>
          ))) 
          : (
          <p>Вправ поки немає</p>
        )}
      </div>
    )}
  </div>
)}





{page === 'Результати' && (
  <div className="Results">
    <h1>Результати</h1>
    {profile?.role === 'trainer' && (
      <div className="TrainerResults">
        {selectedClient === null ? (
          <div className="ClientsList">
            <h2>Оберіть клієнта</h2>
            {clients.map(client => (
              <div className="ClientCard" key={client.id} onClick={() => setSelectedClient(client)}>
                <h3>{client.client_name}</h3>
              </div>
            ))}
          </div>
        ) : selectedResultWorkout === null ? (
          <div className="ClientWorkouts">
            <button onClick={() => setSelectedClient(null)}>Назад</button>
            <h2>Тренування клієнта: {selectedClient.client_name}</h2>
            {clientWorkouts.length > 0 ? (
              clientWorkouts.map(workout => (
                <div className="WorkoutCard" key={workout.id} onClick={() => setSelectedResultWorkout(workout)}>
                  <h3>Тренування №{workout.id}</h3>
                  <p>Дата: {workout.date}</p>
                </div>
              ))
            ) : (
              <p>Тренувань поки немає</p>
            )}
          </div>
        ) : (
          <div className="WorkoutResults">
            <button onClick={() => setSelectedResultWorkout(null)}>Назад</button>
            <h2>Результати тренування №{selectedResultWorkout.id}</h2>
            {workoutResults.length > 0 ? (
              Object.values(
                workoutResults.reduce((groups, result) => {
                  const key = result.exercise_name
                  if (!groups[key]) {
                    groups[key] = {
                      exerciseName: result.exercise_name,
                      results: []
                    }
                  }
                  groups[key].results.push(result)
                  return groups
                }, {})
              ).map(group => (
                <div className="ExerciseResultCard" key={group.exerciseName}>
                  <h3>{group.exerciseName}</h3>
                  {group.results
                    .sort((a, b) => a.set_num - b.set_num)
                    .map(result => (
                      <div className="SetResult" key={result.id}>
                        <p>Підхід: {result.set_num}</p>
                        <p>Вага: {result.weight} кг</p>
                        <p>Повторення: {result.repetitions}</p>
                      </div>
                    ))}
                </div>
              ))
            ) : (
              <p>Результатів поки немає</p>
            )}
          </div>
        )}
      </div>
    )}
    {profile?.role === 'client' && (
      <div className="ClientResults">
        {selectedClientResultWorkout === null ? (
          <div>
            <h2>Мої тренування</h2>
            {workouts.length > 0 ? (
              workouts.map(workout => (
                <div className="WorkoutCard" key={workout.id} onClick={() => setSelectedClientResultWorkout(workout)}>
                  <h3>Тренування №{workout.id}</h3>
                  <p>Дата: {workout.date}</p>
                </div>
              ))
            ) : (
              <p>Тренувань поки немає</p>
            )}

            <div className="ProgressSection">
              <h2>Мій прогрес</h2>
              {[...new Set(clientResults.map(result => result.exercise_name))].map(name => {
                const progress = getExerciseProgress(name)
                return (
                  <div className="ExerciseProgress" key={name}>
                    <h3>{name}</h3>
                    <ProgressChart title="Максимальна вага" data={progress} valueKey="maxWeight" unit=" кг" />
                    <ProgressChart title="Розрахунковий 1ПМ" data={progress} valueKey="max1RM" unit=" кг" />
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div>
            <button onClick={() => setSelectedClientResultWorkout(null)}>Назад</button>
            <h2>Мої результати</h2>
            <h3>Тренування №{selectedClientResultWorkout.id}</h3>
            {Object.values(
              clientResults
                .filter(result => result.workout === selectedClientResultWorkout.id)
                .reduce((groups, result) => {
                  const key = result.exercise_name

                  if (!groups[key]) {
                    groups[key] = {
                      exerciseName: result.exercise_name,
                      results: []
                    }
                  }
                  groups[key].results.push(result)
                  return groups
                }, {})
            ).map(group => (
              <div className="ExerciseResultCard" key={group.exerciseName}>
                <h3>{group.exerciseName}</h3>
                {group.results
                  .sort((a, b) => a.set_num - b.set_num)
                  .map(result => (
                    <div className="SetResult" key={result.id}>
                      <p>Підхід: {result.set_num}</p>
                      <p>Вага: {result.weight} кг</p>
                      <p>Повторення: {result.repetitions}</p>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        )}
      </div>
    )}
  </div>
)}



{
page === 'Профіль' && (
<div className="Profile">
<h1>Мій профіль</h1>
  {profile ? 
  (<div className="ProfileCards">
      <div className="ProfileCard">
        <h3>Логін</h3>
        <p>{profile.username}</p>
      </div>

      <div className="ProfileCard">
        <h3>Роль</h3>
        <p>{profile.role}</p>
      </div>

      <div className="ProfileCard">
        <h3>Вік</h3>
        <p>{profile.age} років</p>
      </div>

      <div className="ProfileCard">
        <h3>Вага</h3>
        <p>{profile.weight} кг</p>
      </div>
    </div>) 
    : 
    (<p>Завантаження профілю...</p>
  )}
</div>
)
}

</main>
</div>
{
showRegister === true &&
<div className='ModalOverlay'>
<div className='Modal'>
  <button onClick={()=>setShowRegister(false)} className='ModalClose'>✕</button>
{
authPage==='login'
?
<div>
    <h1>Вхід</h1>
    <form className='RegisterForm' onSubmit={handleLogin}>
      <input type='text' required placeholder='login' name='username'></input>
      <input type='password' required placeholder='password' name='password'></input>
      <button type='submit'>accept</button>
      <p onClick={()=>setAuthPage('register')}>Немає облікового запису? Зареєструватись</p>
    </form>
</div>
:
<div>
    <h1>Реєстрація</h1>
    <form className='RegisterForm' onSubmit={handleRegister}>
      <input type='text' required placeholder='login' name='username'></input>
      <input type='password' required placeholder='password' name='password'></input>
      <input type='password' required placeholder='repeat password' name='repeatPassword'></input>
      <select name='role' required>
        <option value="client">Клієнт</option>
        <option value="trainer">Тренер</option>
      </select>
      <input type='number' required placeholder='age' name='age' min="14"></input>
      <input type='number' step="0.1" required placeholder='weight' name='weight' min="1"></input>
      <button type='submit'>accept</button>
      <p onClick={()=>setAuthPage('login')}>Вже є обліковий запис? Увійти</p>
    </form>
</div>
}
</div>
</div>
}
</>
)}

function ProgressChart({ title, data, valueKey, unit }) {
  const width = 600
  const height = 260
  const left = 55
  const right = 25
  const top = 30
  const bottom = 55
  if (data.length === 0) return null
  const values = data.map(item => Number(item[valueKey]))
  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)
  const range = maxValue - minValue || 1
  const min = Math.max(0, minValue - range * 0.2)
  const max = maxValue + range * 0.2
  const scale = max - min || 1
  const points = values.map((value, index) => {
    const x = left + index * (width - left - right) / Math.max(data.length - 1, 1)
    const y = height - bottom - ((value - min) / scale) * (height - top - bottom)
    return { x, y, value, date: data[index].date }
  })
  const linePoints = points.map(point => `${point.x},${point.y}`).join(' ')
  return (
    <div className="ChartCard">
      <h3>{title}</h3>
      <svg viewBox={`0 0 ${width} ${height}`} className="ProgressChart">
        {[0, 1, 2, 3, 4].map(i => {
          const y = top + i * (height - top - bottom) / 4
          const value = max - i * (max - min) / 4

          return (
            <g key={i}>
              <line x1={left} y1={y} x2={width - right} y2={y} />
              <text x={left - 10} y={y + 4} textAnchor="end">
                {value.toFixed(1)}{unit}
              </text>
            </g>
          )
        })}
        <polyline points={linePoints} />
        {points.map((point, index) => (
          <g key={index}>
            <circle cx={point.x} cy={point.y} r="6" />
            <text x={point.x} y={height - 20} textAnchor="middle">
              {new Date(point.date).toLocaleDateString('uk-UA', {
                day: '2-digit',
                month: '2-digit'
              })}
            </text>
            <title>{point.value}{unit}</title>
          </g>
        ))}
      </svg>
    </div>
  )
}


export default App
