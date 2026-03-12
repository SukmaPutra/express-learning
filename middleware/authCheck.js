
function authCheck(req, res, next) {

  // 1. Ambil header Authorization
  const authHeader = req.headers['authorization'];

  // 2. Cek apakah header ada
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token tidak ditemukan.'
    });
  }

  // 3. Format header harus: "Bearer <token>"
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({
      success: false,
      message: 'Format token tidak valid. Gunakan: Bearer <token>'
    });
  }

  const token = parts[1];

  // 4. Validasi token (simulasi — nanti diganti JWT verify)
  if (token !== 'secret-token-123') {
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid atau sudah expired'
    });
  }

  // 5. Simpan info user ke req agar bisa diakses route handler
  req.user = {
    id: 1,
    name: 'John Doe',
    role: 'admin'
  };

  next(); // token valid — lanjutkan request
}