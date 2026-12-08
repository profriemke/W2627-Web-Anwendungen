/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'
import db from '@adonisjs/lucid/services/db'
import hash from '@adonisjs/core/services/hash'

router.post('/register', async ({ request, response, session }) => {
  const first_name = request.input('first_name')
  const last_name = request.input('last_name')
  const login = request.input('login')
  const password = request.input('password')

  if (!login || !password || !first_name || !last_name) {
    session.flash('notification', {
      type: 'error',
      message: 'Du musst alle Felder ausfüllen.',
    })

    return response.redirect().back()
  }
  const result = await db.table('user')
    .insert({
      first_name: first_name,
      last_name: last_name,
      password: await hash.make(password),
      login: login
    })
  console.log(result)
  return response.redirect('/login')
})

router.get('/register', async ({ view }) => {
  return view.render('pages/auth/register')
})

router.post('admin/posts/edited', async ({ request, response, session }) => {
  if (!session.get('login')) {
    return response.redirect('/login')
  }
  const result = await db.from('post')
    .where({
      id: request.input('id')
    })
    .update({
      title: request.input('title'),
      teaser: request.input('teaser'),
      text: request.input('text'),
      author: session.get('login')
    })
  if (result == 0) {
    return response.redirect('/')
  }
  return response.redirect('/posts/' + request.input('id'))

})

router.get('/admin/posts/edit/:id', async ({ view, params, session, response }) => {
  if (!session.get('login')) {
    return response.redirect('/login')
  }

  const post = await db.from('post')
    .select('*')
    .where({
      id: params.id
    })
    .first()
  console.log(post)
  return view.render('pages/admin/posts/edit', { post })
})


router.get('/login', async ({ view }) => {
  return view.render('pages/login')
})

router.get('/logout', async ({ session, response }) => {
  // session.forget('login')
  session.clear()
  return response.redirect('/')
})

router.post('/login', async ({ request, response, session }) => {
  const login = request.input('login')
  const password = request.input('password')

  const user = await db.from('user')
    .select('*')
    .where({
      login: login
    })
    .first()

  if (!user) {
    return response.redirect('/login')
  }

  if (! await hash.verify(user.password, password)) {
    return response.redirect('/login')
  }

  session.put('login', user.login)
  session.put('first_name', user.first_name)
  session.put('last_name', user.last_name)
  return response.redirect('/')
})

router.get('/', async ({ view }) => {

  const posts = await db.from('post')
    .select('*')
    .orderBy('id', 'desc')
  console.log(posts)
  console.log(await view.render('pages/posts/index', { posts: posts }))

  return view.render('pages/posts/index', { posts: posts })
})

router.get('/admin/posts/create', async ({ view, session, response }) => {
  if (!session.get('login')) {
    return response.redirect('/login')
  }
  return view.render('pages/admin/posts/create')
})

router.post('/admin/posts/created', async ({ request, response, session }) => {
  if (!session.get('login')) {
    return response.redirect('/login')
  }

  const title = request.input('title')
  const teaser = request.input('teaser')
  const text = request.input('text')

  if (!title || !teaser || !text) {
    return 'Fehler!'
  }

  await db.table('post')
    .insert(
      {
        title: title,
        teaser: teaser,
        text: text,
        author: session.get('login'),
        date: new Date().toString()
      }
    )

  return response.redirect('/')
})



router.get('/posts/:id', async ({ view, params }) => {

  const post = await db.from('post')
    .select('*')
    .where('id', params.id)
    .first()
  if (!post) {
    return 'Post nicht gefunden'
  }
  const author = await db.from('user')
    .select(['first_name', 'last_name'])
    .where({
      login: post.author
    })
    .first()
  console.log(author)
  console.log(post)
  return view.render('pages/posts/show', { post, author })

})



router.get('/session/text', async ({ session }) => {
  session.put('text', 'Riemke war da')
  return 'Wert gesetzt'
})

router.get('/session/text/show', async ({ session }) => {
  return session.get('text')
})

router.get('/session/counter', async ({ view, session }) => {
  const count = session.get('count')

  if (count === undefined) {
    session.put('count', 1)
  } else {
    session.put('count', count + 1)
  }

  return view.render('pages/session/counter', {
    count: session.get('count'),
  })
})

router.get('/hash', async () => {
  return await hash.make("123")
})