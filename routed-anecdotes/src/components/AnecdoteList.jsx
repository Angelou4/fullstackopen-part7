import { useAnecdotes } from '../hooks'

const AnecdoteList = () => {
  const { anecdotes, deleteAnecdote } = useAnecdotes()

  const handleDelete = (anecdote) => {
    const confirmed = window.confirm(
      `Delete "${anecdote.content}"?`
    )

    if (confirmed) {
      deleteAnecdote(anecdote.id)
    }
  }

  return (
    <div>
      <h2>Anecdotes</h2>

      <ul>
        {anecdotes.map(anecdote => (
          <li key={anecdote.id}>
            {anecdote.content}{' '}

            <button onClick={() => handleDelete(anecdote)}>
              delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default AnecdoteList