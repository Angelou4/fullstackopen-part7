import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import userService from '../services/users'

const UsersContainer = styled.div`
  padding: 24px;
  border-radius: 8px;
  background: white;
`

const UsersTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`

const HeaderCell = styled.th`
  padding: 12px 16px;
  text-align: left;
  border-bottom: 2px solid #9ca3af;
  background: #f3f4f6;
`

const Cell = styled.td`
  padding: 12px 16px;
  border-bottom: 1px solid #d1d5db;
`

const UserLink = styled(Link)`
  color: #1d4ed8;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

const Users = () => {
  const result = useQuery({
    queryKey: ['users'],
    queryFn: userService.getAll,
  })

  if (result.isLoading) {
    return <div>loading users...</div>
  }

  if (result.isError) {
    return <div>users could not be loaded</div>
  }

  const users = result.data

  return (
    <UsersContainer>
      <h2>Users</h2>

      <UsersTable>
        <thead>
          <tr>
            <HeaderCell>user</HeaderCell>
            <HeaderCell>blogs created</HeaderCell>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <Cell>
                <UserLink to={`/users/${user.id}`}>{user.name}</UserLink>
              </Cell>

              <Cell>{user.blogs.length}</Cell>
            </tr>
          ))}
        </tbody>
      </UsersTable>
    </UsersContainer>
  )
}

export default Users
