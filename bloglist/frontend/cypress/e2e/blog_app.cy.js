describe('Blog app', function () {
  beforeEach(function () {
    cy.request('POST', 'http://localhost:3003/api/testing/reset')

    cy.request('POST', 'http://localhost:3003/api/users', {
      name: 'Angelo',
      username: 'angelo',
      password: 'secret123',
    })

    cy.visit('/')
  })

  describe('Login', function () {
    beforeEach(function () {
      cy.contains('login').click()
    })

    it('succeeds with correct credentials', function () {
      cy.get('input[name="Username"]').type('angelo')
      cy.get('input[name="Password"]').type('secret123')
      cy.get('button[type="submit"]').click()

      cy.contains('Angelo logged in')
      cy.url().should('eq', `${Cypress.config().baseUrl}/`)
    })

    it('fails with wrong credentials', function () {
      cy.get('input[name="Username"]').type('angelo')
      cy.get('input[name="Password"]').type('wrongpassword')
      cy.get('button[type="submit"]').click()

      cy.get('.error')
        .should('contain', 'wrong username or password')
        .and('have.css', 'color', 'rgb(153, 27, 27)')
    })
  })

  describe('When logged in', function () {
    beforeEach(function () {
      cy.contains('login').click()

      cy.get('input[name="Username"]').type('angelo')
      cy.get('input[name="Password"]').type('secret123')
      cy.get('button[type="submit"]').click()

      cy.contains('Angelo logged in')
    })

    it('a blog can be created', function () {
      cy.contains('create').click()

      cy.get('input[name="Title"]').type('A blog created by Cypress')
      cy.get('input[name="Author"]').type('Angelo')
      cy.get('input[name="Url"]').type('https://example.com/cypress')

      cy.get('button[type="submit"]').click()

      cy.url().should('eq', `${Cypress.config().baseUrl}/`)
      cy.contains('A blog created by Cypress')
    })

    it('a blog can be liked', function () {
      cy.contains('create').click()

      cy.get('input[name="Title"]').type('Blog to be liked')
      cy.get('input[name="Author"]').type('Angelo')
      cy.get('input[name="Url"]').type('https://example.com/liked-blog')

      cy.get('button[type="submit"]').click()

      cy.contains('a', 'Blog to be liked').click()

      cy.contains('0 likes')
      cy.contains('button', 'like').click()
      cy.contains('1 likes')
    })

    it('a blog can be deleted by its creator', function () {
      cy.contains('create').click()

      cy.get('input[name="Title"]').type('Blog to be removed')
      cy.get('input[name="Author"]').type('Angelo')
      cy.get('input[name="Url"]').type('https://example.com/remove-blog')

      cy.get('button[type="submit"]').click()

      cy.contains('a', 'Blog to be removed').click()

      cy.on('window:confirm', (message) => {
        expect(message).to.contain('Remove blog Blog to be removed by Angelo?')
        return true
      })

      cy.contains('button', 'remove').click()

      cy.url().should('eq', `${Cypress.config().baseUrl}/`)
      cy.contains('a', 'Blog to be removed').should('not.exist')
    })
  })
})
