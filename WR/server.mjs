import express from "express"
import { Server } from "socket.io"
import { createServer } from "http"
import path from "path"
import { fileURLToPath } from "url"

const app = express()
const server = createServer(app)
const io = new Server(server)

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

app.use(express.static(path.join(__dirname, "public")))

// socket.id -> { roomId, isInitiator }
const users = {}

io.on("connection",(socket)=>{
  //대화 방 참가 시 처리
  socket.on('join',({roomId})=>{
    const room=io.sockets.adapter.rooms.get(roomId)
    const roomSize=room? room.size:0
    // 풀방 시 거절
    if(roomSize>=2){
      socket.emit("room-full")
      return
    }

    const isInitiator=roomSize===0
    socket.join(roomId)
    users[socket.id]={roomId,isInitiator}

    socket.emit("joined",{isInitiator})

    if (!isInitiator){
      socket.to(roomId).emit("peer-joined")
    }
  })
  socket.on("offer",({offer})=>{
    const user=users[socket.id]
    if(!user) return
    socket.to(user.roomId).emit("offer",{offer})
  })
  socket.on("answer",({answer})=>{
    const user=users[socket.id]
    if(!user) return
    socket.to(user.roomId).emit("answer",{answer})
  })
  socket.on("ice-candidate",({candidate})=>{
    const user=users[socket.id]
    if(!user) return
    socket.to(user.roomId).emit("ice-candidate",{candidate})
  })



  socket.on("disconnect",()=>{
    const user = users[socket.id]   
    if(user){
      socket.to(user.roomId).emit('peer-left')
      delete users[socket.id]
      console.log(`${socket.id} 연결 종료`)
    }
})
})

server.listen(3000, () => {
    console.log("서버 실행 중... http://localhost:3000")
})
