import React from 'react'

export default function Guardian(){
  return <svg className="art" viewBox="0 0 460 320" aria-hidden="true">
    <defs>
      <linearGradient id="rim" x2=".6" y2="1">
        <stop stopColor="#0b9873"/><stop offset="1" stopColor="#006452"/>
      </linearGradient>
      <linearGradient id="face" x2=".4" y2="1">
        <stop stopColor="#fffff4"/><stop offset="1" stopColor="#dffbd9"/>
      </linearGradient>
      <path id="spark" d="M0-20Q3-3 19 0Q3 3 0 20Q-3 3-19 0Q-3-3 0-20"/>
    </defs>
    <path fill="#ade8cb" d="M135 254C79 247 70 180 107 152C81 91 151 40 202 68C236 6 323 32 325 94C390 78 427 148 387 196C423 258 344 299 303 264C276 311 173 303 135 254Z"/>
    <ellipse cx="236" cy="285" rx="94" ry="9" fill="#74c3a5" opacity=".55"/>
    <g fill="#083f37" stroke="#083f37" strokeWidth="16" strokeLinecap="round">
      <path d="M212 236l-8 40h-20M261 236l11 40h19"/>
      <path d="M161 157Q99 168 105 215M307 158Q345 176 362 139" fill="none"/>
    </g>
    <circle cx="106" cy="215" r="16" fill="#006653"/>
    <g transform="rotate(-7 235 160)">
      <path d="M229 45Q238 41 247 46L324 79Q340 84 339 103C338 176 322 231 249 263Q239 268 227 263C150 230 134 174 135 100Q135 86 149 80Z" fill="#004b40"/>
      <path d="M223 39Q232 35 242 40L319 73Q335 78 334 97C333 170 317 225 244 257Q234 262 222 257C145 224 129 168 130 94Q130 80 144 74Z" fill="url(#rim)"/>
      <path d="M231 60L309 94C309 161 295 206 233 235C175 209 155 164 154 94Z" fill="url(#face)" stroke="#005c4a" strokeWidth="5" strokeLinejoin="round"/>
      <path d="M147 98L147 89L210 62" fill="none" stroke="#58dbac" strokeWidth="4" strokeLinecap="round"/>
      <g fill="#083f37">
        <rect x="195" y="122" width="14" height="28" rx="7"/>
        <rect x="257" y="122" width="14" height="28" rx="7"/>
      </g>
      <path d="M218 158Q233 178 248 158" stroke="#083f37" strokeWidth="6" strokeLinecap="round" fill="none"/>
      <g fill="#ffac81"><ellipse cx="190" cy="158" rx="12" ry="7"/><ellipse cx="275" cy="158" rx="12" ry="7"/></g>
    </g>
    <g className="wave">
      <path fill="#ffda63" stroke="#123e34" strokeWidth="4" strokeLinejoin="round" d="M342 130L324 106C315 94 325 87 334 95L345 105L339 72C337 60 351 58 353 70L358 91L360 59C361 47 376 49 375 61L374 92L383 68C388 57 400 63 396 74L388 100L399 86C406 77 416 86 410 96L392 130C384 150 357 151 342 130Z"/>
      <path d="M345 105Q366 105 366 125M332 57l-8-10M402 49l7-12" fill="none" stroke="#123e34" strokeWidth="4" strokeLinecap="round"/>
    </g>
    <g transform="translate(38 77) rotate(-13)">
      <path fill="#8062c4" d="M0 20Q0 0 20 0H67Q87 0 87 20V41Q87 60 67 60H54L36 74Q30 78 30 71V60H20Q0 60 0 40Z"/>
      {[23,43,63].map(x=><circle key={x} cx={x} cy="30" r="5" fill="white"/>)}
    </g>
    <use href="#spark" x="123" y="37" fill="#ffb800"/>
    <use href="#spark" x="359" y="225" fill="#007755"/>
    <use href="#spark" x="54" y="211" fill="#007755" transform="translate(21 85) scale(.6)"/>
    <circle cx="396" cy="194" r="6" fill="#ff975d"/><circle cx="71" cy="263" r="7" fill="#ffb800"/>
  </svg>
}
