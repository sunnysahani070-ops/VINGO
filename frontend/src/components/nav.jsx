import React from 'react'
import { FaLocationDot } from "react-icons/fa6";

function Nav (){
  return (
    <div className='w-full h-[80px] fles items-centre justify-between
    md:justify-centre gap-[30px] px-[20px] fixed top-0 z-[9999] bg-[#fff9f6]
    overflow-visible'>
        <h1 className='text-3x1 font-bold mb-2 text-[#ff4d2d]'>VINGO</h1>
        <div className='md:w-[60%] lg:w-[40%] h-[70px] bg-white shadow-x1 rounded-lg
        items-centre gap-[20px]'
      ></div>
      <FaLocationDot />
      <div></div>
    </div>
  )
}

export default Nav
