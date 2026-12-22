"""Original Pocket Tidy instrumental scores. Render with Python, NumPy, SciPy and FFmpeg."""
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
import subprocess,shutil
from functools import lru_cache

R=32000
folder=Path(__file__).resolve().parent
ffmpeg = shutil.which("ffmpeg")
if not ffmpeg:
    raise SystemExit("Install FFmpeg and add it to PATH to regenerate the soundtrack.")
# Bass notes and close, gently moving piano voicings.
chords={
 'C':[36,52,55,59,62],'D':[38,53,57,60,64],'E':[40,55,59,62,67],
 'F':[41,52,57,60,64],'G':[43,53,57,59,64],'A':[33,52,55,60,64],
 'B':[35,50,55,59,62],'H':[40,50,56,59,64],'L':[38,54,57,60,64],
 'M':[41,51,56,60,65],'S':[43,53,57,60,62],'T':[36,52,55,60,64]}
# Each phrase is four bars. Indexes into the current chord or MIDI notes above middle C.
scores=[
 ('Window Seat',78,4,0,'CFED AFSG FEAD DGCT'.replace(' ',''),[
 '76 - 74 72 - 67 - -|69 - - 72 76 - - -|79 - 76 - 74 - 71 -|69 - - - - - 67 -',
 '72 - 76 79 - 76 - -|81 - - 79 76 - 72 -|74 - 72 69 - - 67 -|71 - - - - - - -',
 '69 - 72 - 76 - - 77|79 - 76 74 - 71 - -|72 - - - 67 - 69 72|74 - 76 - 77 - - -',
 '77 - 76 74 - 69 - -|71 - 74 - 67 - - 69|72 - - - 76 - 74 -|72 - - - - - - -']),
 ('Pear Blossom Waltz',86,3,5,'CBEA FDGS FEAH DGCT'.replace(' ',''),[
 '67 - 72 74 76 -|74 - - 71 67 -|64 - 67 - 71 -|72 - - - - -',
 '69 - 72 - 76 77|76 - 74 - 69 -|71 - 74 - 79 -|74 - - - - -',
 '81 - 79 - 76 -|79 - 76 74 71 -|72 - - 69 72 76|71 - 68 - - -',
 '69 - 65 69 72 -|74 - - 71 67 -|64 - 67 - 74 -|72 - - - - -']),
 ('Amber Evenings',68,4,-2,'AFCE DFSG AFEL DMCT'.replace(' ',''),[
 '72 - - - 71 - 67 -|69 - - 72 - - - -|67 - - 64 67 - 71 -|74 - - - - - - -',
 '65 - 69 - 72 - - -|76 - 72 - 69 - 67 -|69 - 72 - 74 - - -|71 - - - - - - -',
 '76 - - 79 76 - 72 -|69 - - - 72 - 76 -|74 - 71 - 67 - 64 -|66 - - - 69 - - -',
 '69 - 65 - 64 - 65 -|68 - - - 72 - - -|67 - 64 - 62 - - -|60 - - - - - - -'])]
@lru_cache(maxsize=384)
def sample(instrument,note,ticks):
    duration=ticks/20
    t=np.arange(int(R*(duration+.6)))/R
    f=440*2**((note-69)/12)
    ph=2*np.pi*f*t
    attack,decay,harm={
        'felt':(.013,1.35,[1,.36,.19,.075,.035,.02]),
        'rhodes':(.021,1.7,[1,.12,.19,.025,.02]),
        'bell':(.012,1.08,[1,.13,.06,.025]),
        'nylon':(.008,.58,[1,.41,.13,.05,.036]),
        'pad':(.37,5,[1,.22,.07]),
        'bass':(.026,1.04,[1,.43,.09,.04])
    }[instrument]
    y=np.zeros_like(t)
    for i,amp in enumerate(harm,1):
        p=ph*i*(1+(i*i-1)*.000057)
        if instrument=='rhodes': p+=.32*np.sin(ph*2.002)*np.exp(-5*t)
        if instrument=='pad':p+=.14*np.sin(2*np.pi*3*t)
        y+=amp*np.sin(p)*np.exp(-t*(i**.76)/decay)
    if instrument=='bell':y+=.19*np.sin(ph*2.758)*np.exp(-4.3*t)
    if instrument in ('felt','pad'):
        y=.73*y+.27*np.sin(ph*1.0024)*np.exp(-t/decay)
    return (y*(1-np.exp(-t/attack))*np.exp(-np.maximum(t-duration,0)*10)).astype('f')
def render(k):
    name,bpm,meter,shift,progression,phrases=scores[k]
    rand=np.random.default_rng(855+k)
    beat=60/bpm
    sections=['intro','A','B','C','D','A','B','interlude','C','D','A','C','B','D','A','out'] if k!=1 else ['intro','A','B','A','D','C','B','D','interlude','A','C','B','D','A','B','C','D','C','D','A','D','out']
    n=int(R*(len(sections)*4*meter*beat+4))
    mix=np.zeros((n,2),'f')
    def put(x,start,gain,pan):
        pos=int(start*R)
        end=min(n,pos+len(x))
        if end>pos:mix[pos:end]+=x[:end-pos,None]*np.array([1-pan,1+pan],'f')*gain
    def play(instrument,note,b,d,v,p=0):
        put(sample(instrument,note+shift,round(d*beat*20)),.07+b*beat+rand.uniform(-.009,.009),v*rand.uniform(.91,1.06),p)
    def noise(low,high,dur):
        t=np.arange(int(R*dur))/R
        return sosfilt(butter(2,[low,high],fs=R,btype='bandpass',output='sos'),rand.normal(size=len(t)))*np.exp(-6*t/dur)
    hat=noise(5500,10200,.125);brush=noise(900,4800,.36)
    t=np.arange(int(R*.38))/R
    kick=np.sin(2*np.pi*(56*t+1.55*(1-np.exp(-32*t))))*np.exp(-13*t)
    for j,part in enumerate(sections):
        phrase='ABCD'.find(part)
        sparse=phrase<0
        if sparse:phrase={'intro':0,'interlude':2,'out':3}[part]
        for bar in range(4):
            start=(4*j+bar)*meter
            root,*notes=chords[progression[phrase*4+bar]]
            last=part=='out' and bar==3
            def time(e):return start+e/2+(.082 if e%2 and k==0 else 0)
            if j or bar>1:
                play('bass',root,start,meter-.18,.23)
                if not sparse and k!=1 and bar%2==0:play('bass',root+7,start+2.55,.8,.125)
            if (j%5 in [2,3,4] or k==2) and not last:
                for i,a in enumerate(notes[1:]):play('pad',a,start,meter-.1,.042,(i-1)*.35)
            keys=['rhodes','felt','nylon'][k]
            for i,a in enumerate(notes):
                play(keys,a,start+i*.038,meter-.32,.097 if not sparse else .125,(i-1.5)*.16)
            if last:continue
            if k==1:
                for u in [1,2]:
                    for i in [1,2,3]:play('nylon',notes[i],start+u+i*.016,.62,.06,-.25)
            else:
                rhythm=[(3,1),(5,3),(7,2)] if k==0 else [(2,1),(3,2),(4,3),(6,2),(7,1)]
                for e,i in rhythm:
                    if e!=7 or bar%2==0:play('felt' if k==0 else 'nylon',notes[i]+(12 if sparse else 0),time(e),.88,.085,.29)
            melody=phrases[phrase].split('|')[bar].split()
            if not sparse or (part=='out' and bar<3):
                for ix,a in enumerate(melody):
                    if a=='-':continue
                    nxt=next((i for i in range(ix+1,len(melody)) if melody[i]!='-'),len(melody))
                    if j%6==4 and ix>4:continue
                    lead=['felt','bell','rhodes'][k]
                    if j%5 in (0,3):lead=['nylon','felt','felt'][k]
                    play(lead,int(a),time(ix),max(.4,(nxt-ix)*.46),.165,-.08)
                    if j%5==2 and ix==0:play('bell',int(a)+12,start+.014,1.38,.034,.26)
                    if j%4==1 and ix==0 and nxt>=3:play('nylon',notes[2],time(2),.5,.075,-.32)
            elif bar%2==1:
                for e,i in enumerate([3,2,1]):play('bell',notes[i]+12,start+1+e*.5,.92,.084,.2)
            if not sparse and j%6!=4 and k!=1:
                for e in range(8):
                    if e%2==1 or k==0:put(hat,time(e)*beat+.08,.012 if e%2 else .007,.25)
                for u in [0,2.52] if k==0 else [0]:put(kick,(start+u)*beat+.07,.105,0)
                for u in [1,3]:put(brush,(start+u)*beat+.085,.042 if k==0 else .024,-.2)
    # Different early reflections in each channel over a soft stereo room tail.
    dry=mix.mean(axis=1)
    for ch in range(2):
        t=np.arange(R*2)/R
        impulse=rand.normal(size=len(t))*np.exp(-4*t)*(t>.03)
        impulse=sosfilt(butter(2,4500,fs=R,output='sos'),impulse)
        impulse/=np.linalg.norm(impulse)
        mix[:,ch]+=.14*fftconvolve(dry,impulse.astype('f'))[:n]
        for lag,gain in [(.047+ch*.017,.1),(beat*.75,.092),(beat*1.5,.044)]:
            i=int(lag*R);mix[i:,ch]+=dry[:-i]*gain
    mix=np.tanh(mix*1.25)
    mix*=min(.65/np.max(np.abs(mix)),.092/np.sqrt(np.mean(mix**2)))
    mix[-4*R:]*=np.linspace(1,0,4*R)[:,None]
    target=folder/'public'/('track%d.mp3'%(k+1))
    subprocess.run([str(ffmpeg),'-y','-loglevel','error','-f','f32le','-ar',str(R),'-ac','2','-i','-','-metadata','title='+name,'-metadata','album=Pocket Tidy','-codec:a','libmp3lame','-b:a','96k',str(target)],input=mix.tobytes(),check=True)
    print(name,n/R,target.stat().st_size,flush=True)
if __name__ == "__main__":
    for k in range(3):
        render(k)

