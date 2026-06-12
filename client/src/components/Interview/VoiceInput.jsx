import { useState, useEffect } from 'react';
import { FaMicrophone, FaStop } from 'react-icons/fa';
import toast from 'react-hot-toast';

const VoiceInput = ({ onTranscript }) => {
  const [listening, setListening] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        onTranscript(transcript);
      };

      rec.onerror = () => {
        setListening(false);
        toast.error('Voice recognition error. Try again!');
      };

      rec.onend = () => setListening(false);
      setRecognition(rec);
    }
  }, []);

  const toggleListening = () => {
    if (!recognition) {
      toast.error('Voice not supported in this browser. Use Chrome!');
      return;
    }
    if (listening) {
      recognition.stop();
      setListening(false);
      toast.success('Voice stopped!');
    } else {
      recognition.start();
      setListening(true);
      toast.success('Listening... Speak now!');
    }
  };

  return (
    <button
      type="button"
      onClick={toggleListening}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
        listening
          ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-200'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
      title={listening ? 'Stop Recording' : 'Start Voice Input'}
    >
      {listening ? (
        <>
          <FaStop /> Stop
        </>
      ) : (
        <>
          <FaMicrophone /> Speak
        </>
      )}
    </button>
  );
};

export default VoiceInput;
