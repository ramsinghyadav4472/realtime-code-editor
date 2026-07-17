import "./App.css"
import { Editor } from "@monaco-editor/react" //monaco-editor is a code editor that provides syntax highlighting, autocompletion, and other features for various programming languages. The Editor component is used to render the Monaco editor in the React application.
import {MonacoBinding} from "y-monaco"  //MonacoBinding is used to bind the Monaco editor to a Yjs document, enabling real-time collaborative editing.
import {useRef,useMemo, useState, useEffect} from "react" //useRef is a React hook that allows you to create a mutable reference to a DOM element or a value that persists across renders. In this case, it's used to store a reference to the Monaco editor instance.
import * as Y from "yjs" //Yjs is a library for building collaborative applications that allows multiple users to edit shared data structures in real-time. It provides conflict-free data types and synchronization mechanisms.
import { WebsocketProvider } from "y-websocket"  //WebsocketProvider is used to connect to a Yjs server over WebSocket, allowing multiple clients to synchronize their Yjs documents in real-time.
import {SocketIOProvider} from "y-socket.io" //SocketIOProvider is used to connect to a Yjs server over Socket.IO, enabling real-time collaboration between clients using the Yjs framework.


function App() {
  const editorRef = useRef(null);
  const [username,setUsername]= useState(()=>{
    return new URLSearchParams(window.location.search).get("username") || ""
  })

 const [users, setUsers]=useState([])

  const ydoc = useMemo(() => new Y.Doc(), []); //useMemo is a React hook that memoizes the creation of the Yjs document (Y.Doc) to ensure that it is only created once during the component's lifecycle. This prevents unnecessary re-creation of the document on every render. 
  //mutiple file ko store karata hai  issi ke help se yjs compare karta hai aur phir jo delta nikalta hai jo sirf server prr jata hai
  const yText = useMemo(() => ydoc.getText("monaco"), [ydoc]); //yText is a Yjs text type that represents the shared text content of the Monaco editor. It is created by calling ydoc.getText("monaco"), which retrieves a Yjs text type associated with the key "monaco" in the Yjs document.

  const handleMount = (editor) => { 
    editorRef.current = editor
    new MonacoBinding(yText, editorRef.current.getModel(), new Set([editorRef.current])); //provider.awareness awareness batata hai kounse user connected hai aur kis ne kitna part select kiya hai au
     //MonacoBinding is used to bind the Monaco editor to the Yjs document. It takes four arguments: the Yjs text type (yText), the Monaco editor model (editorRef.current.getModel()), a set of Monaco editor instances (in this case, just the current editor), and the awareness object from the SocketIOProvider (provider.awareness) that tracks the presence and state of other clients in the room.
    //monacobinding , editor aur yjs jo rahti  hai dono ko connect karta hai taki  editor prr chahe jo changes ho usko turant server prr send karrr deaur dusare user ke pass pahucha paye 

  }

  const handleJoin=(e) =>{
    e.preventDefault()
    setUsername(e.target.username.value)
    window.history.pushState({},"","?username=" + e.target.username.value)
    
  }

  useEffect(()=>{
    if(username){
       const provider = new SocketIOProvider("/", "monaco-room", ydoc,{ 
      autoConnect:true, 

    }); //SocketIOProvider is used to connect to a Yjs server over Socket.IO. It takes three arguments: the server URL, the room name (in this case, "monaco-room"), and the Yjs document (ydoc) that will be synchronized with other clients.
    //above line  server aur user ke beech mein connection establish karta hai, jisse multiple clients ek hi document par real-time mein collaborate kar sakte hain.
     
    provider.awareness.setLocalStateField("user",{username})

    const states=Array.from(provider.awareness.getStates().values())
    console.log(states)
    setUsers(states.filter(state=>state.user && state.user.username).map(state=>state.user))
    
    provider.awareness.on("change",()=>{ 

      const states=Array.from(provider.awareness.getStates().values())
      setUsers(states.filter(state=>state.user && state.user.username).map(state=>state.user))
    })

    function handleBeforeUnload(){
      provider.awareness.setLocalStateField("user",null)
    }
    
    window.addEventListener("beforeunload",handleBeforeUnload)
  
    return()=>{
      
      provider.disconnect()
      window.removeEventListener("beforeunload",handleBeforeUnload)
    }

    }
   },[
    username

  ])


  

if(!username){
  return(
    <main className="h-screen w-full bg-gray-950 flex gap-4 p-4 items-center justify-center"> 
    <form 
    onSubmit={handleJoin}
    className="flex flex-col gap-4">
      <input 
      type="text"
      placeholder="Enter Your Username"
      className="p-2 rounded-lg bg-gray-800 text-white"
      name="username"
      // value={username}
      // onChange={(e)=> setUsername(e.target.value)}
      />

      <button 
      className="p-2 rounded-lg bg-amber-50 text-gray-950 font-bold"
      // onClick={()=>{
      //   if(username.trim()){
      //     setUsername(username.trim())
      //   }
      // }}
      >
        Join
      </button>
    </form>
    </main>  
  )
}

  return (
    <main className="h-screen w-full bg-gray-950 flex gap-4 p-4">
      <aside className="h-full w-1/4 bg-amber-50 rounded-lg">
      <h2 className="text-2xl font-bold p-4 border-b border-gray-300">Users</h2>
      <ul className="p-4">
        {users.map((user, index)=>(
          <li key={index} className="p-2 bg-gray-800 text-white rounded mb-2">
            {user.username}
          </li>
        ))}
      </ul>
      </aside>
      <section className="w-3/4 bg-neutral-800 rounded-lg overflow-hidden">
        <Editor
          height="100%"
          language="javascript"
          theme="vs-dark" 
          defaultValue="// Write your code here"
          onMount={handleMount}
        />
      </section>
    </main >
  )
}

export default App
