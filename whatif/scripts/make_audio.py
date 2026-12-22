#!/usr/bin/env python3
"""Original upbeat_pop bed + cone pops, synthesized (numpy). No samples, no whooshes."""
import struct, sys, wave
import numpy as np
SR=44100; N=SR*60; buf=np.zeros(N)
def add(freq,t0,dur,amp,pluck=False):
    s=int(t0*SR); e=min(N,s+int(dur*SR)); t=np.arange(e-s)/SR
    env=np.exp(-t*3.2)*(1-np.exp(-t*90))
    v=np.sin(2*np.pi*freq*t)
    if pluck: v=v+0.35*np.sin(4*np.pi*freq*t)+0.12*np.sin(6*np.pi*freq*t)
    buf[s:e]+=amp*env*v
chords=[[261.63,329.63,392.0],[196.0,246.94,392.0],[220.0,261.63,329.63],[174.61,220.0,349.23]]
for bar in range(30):
    ch=chords[bar%4]; t0=bar*2.0; dip=0.35 if 29.5<=t0<37.5 else 1.0
    add(ch[0]/2,t0,1.9,0.16*dip)
    for k,f in enumerate(ch): add(f,t0+k*0.02,1.8,0.07*dip,True)
    for beat in range(4):
        add(ch[beat%3]*2,t0+beat*0.5,0.42,0.045*dip,True)
        add(90,t0+beat*0.5,0.12,0.10*dip)
for t in [3.4,9.2,10.4,11.6,21.4,26.8,38.2,41.2,43.2,46.0,48.0,50.0]:
    add(520,t,0.16,0.20); add(180,t,0.12,0.16)
buf*=0.72/(np.max(np.abs(buf)) or 1)
out=sys.argv[1] if len(sys.argv)>1 else "out/music.wav"
with wave.open(out,"wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(buf,-1,1)*32767).astype("<i2").tobytes())
print("wrote",out)
