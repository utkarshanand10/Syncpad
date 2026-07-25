import React from 'react'
import "./App.css"
import { Editor } from "@monaco-editor/react"
import { MonacoBinding } from "y-monaco"
import { useRef, useMemo, useState, useEffect } from 'react'
import { SocketIOProvider } from "y-socket.io"
import * as Y from "yjs";

function App() {

  const [editor, setEditor] = useState(null);
  const [username, Setusername] = useState(() => {
    return new URLSearchParams(window.location.search).get("username") || ""
  })
  const [users, setUsers] = useState([])
  const ydoc = useMemo(() => new Y.Doc(), []); //stores the document
  const yText = useMemo(() => ydoc.getText("monaco"), [ydoc]); //stores the text in the document 

  const handleMount = (editorInstance) => {
    setEditor(editorInstance);
  }

  const handleJoin = (e) => {
    e.preventDefault();
    const newUsername = e.target.username.value;
    Setusername(newUsername);
    window.history.pushState(null, "", `/editor/${newUsername}`)
  }

  useEffect(() => {
    if (username && editor) {
      const provider = new SocketIOProvider("/", "monaco", ydoc, {
        autoConnect: true,
      });

      provider.awareness.setLocalStateField("user", { username: username })

      const updateUsers = () => {
        const states = Array.from(provider.awareness.getStates().values());
        setUsers(states.filter(state => state.user && state.user.username).map(state => state.user));
      };

      provider.awareness.on("change", updateUsers);
      provider.awareness.on("update", updateUsers);

      updateUsers();

      function handleBeforeUnload() {
        provider.awareness.setLocalStateField("user", null);
      }

      window.addEventListener("beforeunload", handleBeforeUnload);

      const monacoBinding = new MonacoBinding(yText, editor.getModel(), new Set([editor]), provider.awareness);

      return () => {
        monacoBinding.destroy();
        window.removeEventListener("beforeunload", handleBeforeUnload);
        provider.disconnect();
      }
    }
  }, [username, editor, ydoc, yText])
  if (!username) {
    return (
      <main className='h-screen w-full bg-gray-950  flex gap-4 p-4 items-center justify-center'>
        <form onSubmit={handleJoin} className='flex flex-col gap-4 items-center justify-center'>
          <input type="text" placeholder='Enter your name' className='bg-amber-400 p-4 rounded-lg' name='username' />
          <button className='p-2 rounded-lg bg-amber-50 text-grey-950 font-bold'
          >Join</button>
        </form>
      </main>
    )
  }
  return (
    <main className="h-screen w-full bg-gray-950  flex gap-4 p-4">
      <aside className='h-full w-1/4 bg-amber-500 rounded-lg'>
        <h1 className='text-3xl font-bold'>Users</h1>
        <ul>
          {users.map((user, index) => (
            <li key={index}>{user.username}</li>
          ))}
        </ul>
      </aside>
      <section className='w-3/4 bg-neutral-800 rounded-lg'>
        <Editor
          height="90vh"
          defaultLanguage="javascript"
          defaultValue="// some comment"
          theme='vs-dark'
          onMount={handleMount}
        />
      </section>
    </main>
  )
}

export default App