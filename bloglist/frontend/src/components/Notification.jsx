import styled from 'styled-components'
import { useNotificationValue } from '../contexts/NotificationContext'

const NotificationBox = styled.div`
  color: ${(props) => (props.$type === 'error' ? 'red' : 'green')};
  background: lightgrey;
  font-size: 20px;
  border: 2px solid;
  border-radius: 5px;
  padding: 10px;
  margin-bottom: 10px;
`

const Notification = () => {
  const notification = useNotificationValue()

  if (!notification.message) {
    return null
  }

  return (
    <NotificationBox $type={notification.type}>
      {notification.message}
    </NotificationBox>
  )
}

export default Notification
