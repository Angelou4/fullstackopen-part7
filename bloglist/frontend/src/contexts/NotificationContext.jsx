import { createContext, useContext, useReducer } from 'react'

const notificationReducer = (state, action) => {
  switch (action.type) {
  case 'SET_NOTIFICATION':
    return {
      message: action.payload.message,
      type: action.payload.type,
    }

  case 'CLEAR_NOTIFICATION':
    return {
      message: null,
      type: null,
    }

  default:
    return state
  }
}

const NotificationContext = createContext()

export const NotificationContextProvider = ({ children }) => {
  const [notification, dispatch] = useReducer(notificationReducer, {
    message: null,
    type: null,
  })

  return (
    <NotificationContext.Provider value={[notification, dispatch]}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotificationValue = () => {
  const [notification] = useContext(NotificationContext)

  return notification
}

export const useNotificationDispatch = () => {
  const [, dispatch] = useContext(NotificationContext)

  return dispatch
}

export default NotificationContext
