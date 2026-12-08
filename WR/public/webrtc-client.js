const ICE_SERVERS = [
    { urls: "stun:stun.l.google.com:19302" },
    
]

let socket=null
let pc=null
let localStream=null

const localVideo = document.getElementById("localVideo")
const remoteVideo = document.getElementById("remoteVideo")

async function getLocalMedia(){
  localStream=await navigator.mediaDevices.getUserMedia({
    video:true,
  })
  localVideo.srcObject=localStream
  return localStream
}

function connectionsignaling(roomId){
  socket=io()
  socket.on("connect",()=>{
    socket.emit("join",{roomId})
  })
  socket.on("joined",({isInitiator})=>{
    console.log(isInitiator? '방 입장 완료 상대 기다리는 중':'방 입장 완료 연결을 시도합니다')
  })
  socket.on("room-full",()=>{
    socket.disconnect()
  })
  socket.on("peer-joined",async ()=>{
    await createOffer()
  })
  socket.on("offer",async({offer})=>{
    await handleOffer(offer)
  })
  socket.on("answer",async ({answer})=>{
    await pc.setRemoteDescription(new RTCSessionDescription(answer))
        console.log("연결 성립")
  })
  socket.on("ice-candidate",async ({candidate})=>{
    if (!candidate) return
        try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate))
        } catch (err) {
            console.error("ICE candidate 추가 실패:", err)
        }
  })
  socket.on("peer-left", () => {
        console.log("상대방이 나갔습니다.")
        remoteVideo.srcObject = null
    })
}


function  createPeerConnection(){
  pc= new RTCPeerConnection({iceServers:ICE_SERVERS})
  localStream.getTracks().forEach(track => pc.addTrack(track, localStream))
  pc.ontrack=(event)=>{
    remoteVideo.srcObject=event.streams[0]
  }
  pc.onicecandidate=(event)=>{
    if (event.candidate){
      socket.emit("ice-candidate", { candidate: event.candidate })
    }
}
  pc.onconnectionstatechange=()=>{
    console.log("연결 상태:", pc.connectionState)
  }
  return pc
}


async function createOffer(){
  createPeerConnection()
  const offer = await pc.createOffer()
  await pc.setLocalDescription(offer)
  socket.emit("offer", { offer })
}


async function handleOffer(offer){
  createPeerConnection()
  await pc.setRemoteDescription(new RTCSessionDescription(offer))
  const answer = await pc.createAnswer()
  await pc.setLocalDescription(answer)      
  socket.emit("answer", { answer })         
}
async function startCall(roomId){
  await getLocalMedia()
  connectionsignaling(roomId)
}

function endCall(){
  if(pc) pc.close()
  if(socket) socket.disconnect()
  if (localStream) localStream.getTracks().forEach((track) => track.stop())
  localVideo.srcObject = null
  remoteVideo.srcObject = null
}


window.startCall = startCall
window.endCall = endCall
