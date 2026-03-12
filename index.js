const express = require('express');
const app = express();
const PORT = 3000;

// Import middleware
const logger = require('./middleware/logger');
const authCheck = require('./middleware/authCheck');
const errorHandler = require('./middleware/errorHandler');

// Middleware untuk parsing JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simulasi database — array in-memory
let posts = [
  { id: 1, title: 'Belajar Node.js', content: 'Node.js adalah runtime JavaScript' },
  { id: 2, title: 'Belajar Express', content: 'Express adalah framework Node.js' },
  { id: 3, title: 'Belajar REST API', content: 'REST API menggunakan HTTP methods' },
];

// Route dasar
app.get('/', (req, res) => {
  res.send('Hello World!bdahda');
});

//GET /posts — ambil semua post
app.get('/posts', (req,res,) => {
  res.json({
    success: true,
    total:posts.length,
    data:posts
  })
});
// GET /posts/:id — ambil satu post berdasarkan ID
app.get('/posts/:id', (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const post = posts.find(p => p.id === id);
    if (!post) {
      const error = new Error(`Post dengan ID ${id} tidak ditemukan`);
      error.statusCode = 404;
      return next(error);
    }
    res.json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
});

//POST
// ✅ Protected routes — wajib pakai token
app.post('/posts', authCheck, (req, res, next) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      const error = new Error('Field title dan content wajib diisi');
      error.statusCode = 400;
      return next(error);
    }
    const postBaru = {
      id: posts.length > 0 ? posts[posts.length - 1].id + 1 : 1,
      title,
      content,
      author: req.user.name // ← dari authCheck middleware!
    };
    posts.push(postBaru);
    res.status(201).json({ success: true, message: 'Post berhasil ditambahkan', data: postBaru });
  } catch (err) {
    next(err);
  }
});


//PUT  → Replace seluruh data    → wajib kirim semua field
// PUT /posts/:id — update post berdasarkan ID
app.put('/posts/:id', (req, res) => {

  // 1. Ambil ID dari URL
  const id = parseInt(req.params.id);

  // 2. Cari index post di array (bukan objeknya!)
  const index = posts.findIndex(p => p.id === id);

  // 3. Jika tidak ditemukan
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Post dengan ID ${id} tidak ditemukan`
    });
  }

  // 4. Ambil data baru dari body
  const { title, content } = req.body;

  // 5. Validasi
  if (!title || !content) {
    return res.status(400).json({
      success: false,
      message: 'Field title dan content wajib diisi'
    });
  }

  // 6. Update data — ID dipertahankan, sisanya diganti
  const postUpdated = {
    id: id,
    title: title,
    content: content
  };

  posts[index] = postUpdated;

  // 7. Kirim response
  res.json({
    success: true,
    message: `Post ID ${id} berhasil diupdate`,
    data: postUpdated
  });
});

//DELETE
// DELETE /posts/:id — hapus post berdasarkan ID
app.delete('/posts/:id', authCheck, (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const index = posts.findIndex(p => p.id === id);
    if (index === -1) {
      const error = new Error(`Post dengan ID ${id} tidak ditemukan`);
      error.statusCode = 404;
      return next(error);
    }
    const postDihapus = posts[index];
    posts.splice(index, 1);
    res.json({ success: true, message: `Post ID ${id} berhasil dihapus`, data: postDihapus });
  } catch (err) {
    next(err);
  }
});


app.use(errorHandler);




// Jalankan server
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});