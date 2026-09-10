import React, { useState, useRef, useEffect } from 'react';



export default function ChatConsole() {

  const [messages, setMessages] = useState([

    { role: 'system', content: 'Secure connection established. Routing engines primed.' }

  ]);

  const [inputValue, setInputValue] = useState('');

  const [isListening, setIsListening] = useState(false);

  const chatWindowRef = useRef(null);



  const recognitionRef = useRef(null);



  useEffect(() => {

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {

      recognitionRef.current = new SpeechRecognition();

      recognitionRef.current.continuous = false;

      recognitionRef.current.interimResults = false;

      recognitionRef.current.lang = 'en-US';



      recognitionRef.current.onresult = (event) => {

        const transcript = event.results[0][0].transcript;

        setInputValue(prev => (prev ? prev + " " : "") + transcript);

      };



      recognitionRef.current.onend = () => {

        setIsListening(false);

      };

      

      recognitionRef.current.onerror = (event) => {

        console.error("Speech recognition error", event.error);

        setIsListening(false);

      };

    }

  }, []);



  const toggleListening = () => {

    if (isListening) {

      recognitionRef.current?.stop();

      setIsListening(false);

    } else {

      if (recognitionRef.current) {

        try {

          recognitionRef.current.start();

          setIsListening(true);

        } catch (e) {

          console.error(e);

        }

      } else {

        alert("Speech Recognition API is not supported in this browser.");

      }

    }

  };



  const handleSend = async () => {

    if (!inputValue.trim()) return;

    const newMsg = { role: 'investigator', content: inputValue };

    setMessages(prev => [...prev, newMsg]);

    setInputValue('');

    

    const loadingId = Date.now();

    let sysRes = 'Analyzing matrix metrics...';

    setMessages(prev => [...prev, { id: loadingId, role: 'system', content: sysRes }]);

    

    try {

      const response = await fetch('/server/api-backend/api/v1/chat', {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({ query: newMsg.content, role_token: "Investigator" })

      });

      const data = await response.json();

      

      let finalRes = data.response || data.message || "No response generated.";

      

      setMessages(prev => prev.map(msg => msg.id === loadingId ? { ...msg, content: finalRes } : msg));

      

      // Trigger Catalyst Zia TTS

      try {

        const ttsResponse = await fetch('/server/api-backend/api/v1/chat/tts', {

          method: 'POST',

          headers: { 'Content-Type': 'application/json' },

          body: JSON.stringify({ query: finalRes, role_token: "Investigator" })

        });

        

        if (ttsResponse.ok && ttsResponse.headers.get('content-type') === 'audio/mpeg') {

          const blob = await ttsResponse.blob();

          const url = window.URL.createObjectURL(blob);

          const audio = new Audio(url);

          audio.play();

        } else {

          console.log("Zia TTS fallback: No audio returned.");

        }

      } catch (e) {

        console.error("Zia TTS execution error", e);

      }

      

    } catch (error) {

      console.error("Chat API Error:", error);

      setMessages(prev => prev.map(msg => msg.id === loadingId ? { ...msg, content: "[ERROR] Failed to connect to reasoning engine." } : msg));

    }

  };



  const handleExportPDF = async () => {

    try {

      const payload = messages.map(m => ({ role: m.role, content: m.content }));

      const response = await fetch('/server/api-backend/api/v1/chat/export', {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({ messages: payload })

      });

      

      if (response.ok) {

        const blob = await response.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');

        a.href = url;

        a.download = `Intelligence_Transcript_${new Date().getTime()}.txt`;

        document.body.appendChild(a);

        a.click();

        document.body.removeChild(a);

        window.URL.revokeObjectURL(url);

      } else {

        console.error("Failed to export PDF from SmartBrowz endpoint.");

      }

    } catch (error) {

      console.error("Export API Error:", error);

    }

  };



  return (

    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#0f172a' }}>

      <div style={{ padding: '10px', display: 'flex', justifyContent: 'flex-end', borderBottom: '1px solid #334155' }}>

        <button 

          onClick={handleExportPDF}

          style={{ background: '#059669', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>

          Download Local PDF

        </button>

      </div>



      <div ref={chatWindowRef} style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>

        {messages.map((msg, idx) => (

          <div key={idx} style={{ alignSelf: msg.role === 'investigator' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>

            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '4px', textAlign: msg.role === 'investigator' ? 'right' : 'left' }}>

              {msg.role.toUpperCase()}

            </div>

            <div style={{ 

              padding: '12px 16px', 

              borderRadius: '8px', 

              backgroundColor: msg.role === 'investigator' ? '#0284c7' : '#1e293b',

              color: '#f8fafc',

              border: msg.role === 'system' ? '1px solid #334155' : 'none'

            }}>

              {msg.content}

            </div>

          </div>

        ))}

      </div>



      <div style={{ padding: '20px', borderTop: '1px solid #334155', backgroundColor: '#1e293b' }}>

        <div style={{ display: 'flex', gap: '10px' }}>

          <button 

            onClick={toggleListening}

            style={{ padding: '10px', background: isListening ? '#ef4444' : '#475569', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>

            {isListening ? '🛑' : '🎤'}

          </button>

          <input 

            type="text" 

            value={inputValue}

            onChange={(e) => setInputValue(e.target.value)}

            onKeyDown={(e) => e.key === 'Enter' && handleSend()}

            placeholder="Query operational crime matrices..."

            style={{ flex: 1, padding: '10px 15px', borderRadius: '4px', border: '1px solid #334155', backgroundColor: '#0f172a', color: 'white' }}

          />

          <button 

            onClick={handleSend}

            style={{ padding: '10px 20px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>

            Send

          </button>

        </div>

      </div>

    </div>

  );

}

