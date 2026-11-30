import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

const VERIFIED_LEGACY_FIELDS = {
  isVerified: true,
  otpHash: null,
  otpExpiresAt: null,
  otpAttempts: 0,
  otpLastSentAt: null,
};

function withLegacyVerification(user) {
  if (user.isVerified === undefined || user.isVerified === null) {
    return { ...user, ...VERIFIED_LEGACY_FIELDS };
  }
  return {
    ...user,
    otpHash: user.otpHash ?? null,
    otpExpiresAt: user.otpExpiresAt ?? null,
    otpAttempts: user.otpAttempts ?? 0,
    otpLastSentAt: user.otpLastSentAt ?? null,
  };
}

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    const salt = bcrypt.genSaltSync(10);
    const defaultPassword = bcrypt.hashSync('123456', salt);
    const initialUsers = [
      {
        id: 'user-admin-01',
        fullName: 'Quản Trị Viên Noir',
        email: 'admin@noir.vn',
        role: 'admin',
        password: defaultPassword,
        phone: '0901234567',
        address: '88 Tràng Tiền, Hoàn Kiếm, Hà Nội',
        provider: 'local',
        avatar: 'https://ui-avatars.com/api/?name=Admin+Noir&background=121212&color=ffffff',
        createdAt: new Date().toISOString(),
        ...VERIFIED_LEGACY_FIELDS,
      },
      {
        id: 'user-customer-01',
        fullName: 'Nguyễn Văn An',
        email: 'khachhang@noir.vn',
        role: 'customer',
        password: defaultPassword,
        phone: '0988776655',
        address: '123 Nguyễn Trãi, Thanh Xuân, Hà Nội',
        provider: 'local',
        avatar: 'https://ui-avatars.com/api/?name=Nguyen+Van+An&background=2563eb&color=ffffff',
        createdAt: new Date().toISOString(),
        ...VERIFIED_LEGACY_FIELDS,
      },
    ];
    fs.writeFileSync(USERS_FILE, JSON.stringify(initialUsers, null, 2), 'utf-8');
  }
}

ensureDataFile();

function readLocalUsers() {
  try {
    ensureDataFile();
    const data = fs.readFileSync(USERS_FILE, 'utf-8');
    const users = JSON.parse(data).map(withLegacyVerification);
    return users;
  } catch (err) {
    console.error('Lỗi đọc file users.json:', err.message);
    return [];
  }
}

function writeLocalUsers(users) {
  try {
    ensureDataFile();
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Lỗi ghi file users.json:', err.message);
  }
}

function persistLegacyVerification() {
  const users = readLocalUsers();
  writeLocalUsers(users);
}

persistLegacyVerification();

export const dbAdapter = {
  isMongoConnected() {
    return mongoose.connection.readyState === 1;
  },

  async migrateExistingUsers() {
    const localUsers = readLocalUsers().map(withLegacyVerification);
    writeLocalUsers(localUsers);

    if (!this.isMongoConnected()) return;

    try {
      await User.updateMany(
        { $or: [{ isVerified: { $exists: false } }, { isVerified: null }] },
        { $set: VERIFIED_LEGACY_FIELDS }
      );
    } catch (err) {
      console.warn('Migration isVerified MongoDB thất bại:', err.message);
    }
  },

  async findUserByEmail(email) {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!normalizedEmail) return null;

    if (this.isMongoConnected()) {
      try {
        const user = await User.findOne({ email: normalizedEmail });
        if (user) return user;
      } catch (err) {
        console.warn('Truy vấn MongoDB lỗi, kiểm tra file database:', err.message);
      }
    }

    const localUsers = readLocalUsers();
    return localUsers.find((u) => u.email.toLowerCase() === normalizedEmail) || null;
  },

  async findUserById(id) {
    if (!id) return null;

    if (this.isMongoConnected()) {
      try {
        if (mongoose.Types.ObjectId.isValid(id)) {
          const user = await User.findById(id);
          if (user) return user;
        }
      } catch (err) {
        console.warn('Truy vấn MongoDB theo ID lỗi:', err.message);
      }
    }

    const localUsers = readLocalUsers();
    return localUsers.find((u) => u.id === id || u._id === id) || null;
  },

  async createUser({
    fullName,
    email,
    password,
    phone = '',
    address = '',
    provider = 'local',
    avatar = '',
    role = 'customer',
    isVerified = false,
    otpHash = null,
    otpExpiresAt = null,
    otpAttempts = 0,
    otpLastSentAt = null,
  }) {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const userRole = role || 'customer';

    let mongoUser = null;
    if (this.isMongoConnected()) {
      try {
        const newUser = new User({
          fullName,
          email: normalizedEmail,
          password,
          phone,
          address,
          provider,
          avatar,
          role: userRole,
          isVerified,
          otpHash,
          otpExpiresAt,
          otpAttempts,
          otpLastSentAt,
        });
        mongoUser = await newUser.save();
      } catch (err) {
        console.warn('Lưu vào MongoDB thất bại, lưu vào file database:', err.message);
      }
    }

    const localUsers = readLocalUsers();
    const existingIndex = localUsers.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
    const userId = mongoUser ? mongoUser._id.toString() : `usr-${Date.now()}`;
    const userObj = {
      id: userId,
      _id: userId,
      fullName,
      email: normalizedEmail,
      role: userRole,
      password,
      phone,
      address,
      provider,
      avatar: avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=121212&color=ffffff`,
      createdAt: new Date().toISOString(),
      isVerified,
      otpHash,
      otpExpiresAt,
      otpAttempts,
      otpLastSentAt,
    };

    if (existingIndex >= 0) {
      localUsers[existingIndex] = { ...localUsers[existingIndex], ...userObj };
    } else {
      localUsers.push(userObj);
    }
    writeLocalUsers(localUsers);

    return mongoUser || userObj;
  },

  async updateUser(user, patch) {
    const email = (user.email || '').toLowerCase();
    const id = user._id ? user._id.toString() : user.id;
    let mongoUser = null;

    if (this.isMongoConnected() && id && mongoose.Types.ObjectId.isValid(id)) {
      try {
        mongoUser = await User.findByIdAndUpdate(id, { $set: patch }, { new: true });
      } catch (err) {
        console.warn('Cập nhật MongoDB thất bại, ghi file dự phòng:', err.message);
      }
    }

    const localUsers = readLocalUsers();
    const index = localUsers.findIndex(
      (u) => u.email?.toLowerCase() === email || u.id === id || u._id === id
    );
    if (index >= 0) {
      localUsers[index] = { ...localUsers[index], ...patch };
      writeLocalUsers(localUsers);
      return mongoUser || localUsers[index];
    }

    return mongoUser || { ...user, ...patch };
  },
};
