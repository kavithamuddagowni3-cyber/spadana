#!/usr/bin/env node
import dotenv from 'dotenv'
import { MongoClient } from 'mongodb'

dotenv.config()

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/spandan'
const dbName = uri.split('/').pop() || 'spandan'

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

async function main() {
  const client = new MongoClient(uri)
  try {
    await client.connect()
    const db = client.db()
    const rooms = db.collection('rooms')

    console.log('Indexes before:', await rooms.indexes())

    // Drop legacy index if exists
    const indexes = await rooms.indexes()
    const legacy = indexes.find(i => i.name === 'roomCode_1')
    if (legacy) {
      console.log('Dropping legacy index roomCode_1')
      await rooms.dropIndex('roomCode_1')
    }

    // Migrate documents that have `roomCode` -> `code`
    const cursor = rooms.find({ roomCode: { $exists: true, $ne: null } })
    let migrated = 0
    while (await cursor.hasNext()) {
      const doc = await cursor.next()
      const updates = {}
      if (!doc.code) {
        updates.code = String(doc.roomCode).toUpperCase()
      }
      if (updates.code) {
        try {
          await rooms.updateOne({ _id: doc._id }, { $set: updates, $unset: { roomCode: '' } })
          migrated++
        } catch (err) {
          console.warn('Could not set code for', doc._id, err.message)
        }
      } else {
        // just unset roomCode if code already present
        await rooms.updateOne({ _id: doc._id }, { $unset: { roomCode: '' } })
      }
    }
    console.log('Migrated', migrated, 'documents from roomCode -> code')

    // Fill missing code values with generated unique codes
    const missingCursor = rooms.find({ $or: [{ code: { $exists: false } }, { code: null }, { code: '' }] })
    let filled = 0
    while (await missingCursor.hasNext()) {
      const doc = await missingCursor.next()
      let newCode
      let ok = false
      for (let attempt = 0; attempt < 5 && !ok; attempt++) {
        newCode = generateRoomCode()
        try {
          const res = await rooms.updateOne({ _id: doc._id, $or: [{ code: { $exists: false } }, { code: null }, { code: '' }] }, { $set: { code: newCode } })
          if (res.modifiedCount === 1) ok = true
        } catch (err) {
          // duplicate key maybe, retry
        }
      }
      if (ok) filled++
      else console.warn('Failed to assign unique code for', doc._id)
    }

    console.log('Filled', filled, 'missing codes')

    // Ensure unique index on `code` with partial filter to skip nulls
    try {
      await rooms.createIndex({ code: 1 }, { unique: true, partialFilterExpression: { code: { $exists: true, $ne: null } } })
      console.log('Created unique partial index on `code`')
    } catch (err) {
      console.error('Error creating index:', err.message)
    }

    console.log('Indexes after:', await rooms.indexes())
  } finally {
    await client.close()
  }
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
