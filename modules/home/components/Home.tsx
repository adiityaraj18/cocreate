import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/router';

import { socket } from '@/common/lib/socket';
import { useSetRoomId } from '@/common/recoil/room';
import { useModal } from '@/modules/modal';

import NotFoundModal from '../modals/NotFound';

const Home = () => {
  const { openModal } = useModal();
  const setAtomRoomId = useSetRoomId();

  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');

  const router = useRouter();

  useEffect(() => {
    document.body.style.background =
      'linear-gradient(135deg, #f3f4f6 0%, #e0e7ff 50%, #f5f3ff 100%)';
  }, []);

  useEffect(() => {
    socket.on('created', (roomIdFromServer) => {
      setAtomRoomId(roomIdFromServer);
      router.push(roomIdFromServer);
    });

    const handleJoinedRoom = (roomIdFromServer: string, failed?: boolean) => {
      if (!failed) {
        setAtomRoomId(roomIdFromServer);
        router.push(roomIdFromServer);
      } else {
        openModal(<NotFoundModal id={roomId} />);
      }
    };

    socket.on('joined', handleJoinedRoom);

    return () => {
      socket.off('created');
      socket.off('joined', handleJoinedRoom);
    };
  }, [openModal, roomId, router, setAtomRoomId]);

  useEffect(() => {
    socket.emit('leave_room');
    setAtomRoomId('');
  }, [setAtomRoomId]);

  const handleCreateRoom = () => {
    socket.emit('create_room', username);
  };

  const handleJoinRoom = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (roomId) socket.emit('join_room', roomId, username);
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden">
      {/* Soft gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-100 via-indigo-100 to-purple-100" />

      {/* Ambient animated glow */}
      <motion.div
        initial={{ opacity: 0.6, scale: 0.95 }}
        animate={{ opacity: [0.5, 0.8, 0.5], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute w-[450px] h-[450px] rounded-full bg-gradient-to-r from-indigo-400/40 to-purple-400/40 blur-3xl"
      ></motion.div>

      {/* Floating bottom-right logo (main logo.png) */}
      <motion.img
        src="/logo.png"
        alt="COCREATE Accent Logo"
        className="absolute bottom-8 right-8 w-16 h-16 opacity-80"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Main Glass Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 w-full max-w-md p-8 rounded-2xl bg-white/20 backdrop-blur-xl shadow-2xl border border-white/30 text-center"
      >
        {/* Logo beside title */}
        <div className="flex items-center justify-center gap-3 mb-3">
          <img
            src="/logo1.png"
            alt="COCREATE Main Logo"
            className="w-10 h-10"
          />
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-black">
            COCREATE
          </h1>
        </div>

        <h3 className="text-lg font-medium text-gray-600 mb-8">
          Real-time whiteboard
        </h3>

        {/* Form Section */}
        <div className="text-left space-y-4">
          <div>
            <label className="block font-semibold mb-1">Enter your name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-white/60 focus:outline-none focus:ring-2 focus:ring-gray-300"
              placeholder="Username..."
              value={username}
              onChange={(e) => setUsername(e.target.value.slice(0, 15))}
            />
          </div>

          <hr className="my-4 border-gray-300/50" />

          <form onSubmit={handleJoinRoom} className="space-y-3">
            <label className="block font-semibold mb-1">Enter room id</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-white/60 focus:outline-none focus:ring-2 focus:ring-gray-300"
              placeholder="Room id..."
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            />
            <motion.button
              whileHover={{
                scale: 1.05,
                boxShadow: '0px 0px 8px rgba(0,0,0,0.2)',
              }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-2 rounded-md bg-black text-white font-semibold hover:bg-gray-800 transition"
            >
              Join
            </motion.button>
          </form>

          <div className="flex items-center my-6">
            <div className="flex-1 h-px bg-gray-300/60"></div>
            <span className="px-3 text-gray-500 text-sm">or</span>
            <div className="flex-1 h-px bg-gray-300/60"></div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Create new room</label>
            <motion.button
              whileHover={{
                scale: 1.05,
                boxShadow: '0px 0px 8px rgba(0,0,0,0.2)',
              }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCreateRoom}
              className="w-full py-2 rounded-md border border-black font-semibold hover:bg-black hover:text-white transition"
            >
              Create
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Home;
