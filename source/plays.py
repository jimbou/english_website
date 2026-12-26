"""{{play:lift:A}} = cue script for A (own lines + last words of the previous speaker); {{play:lift:all}} = full script"""
import re
P={}
P['lift']=('A: MARLOW · B: FITCH','''
S: The lift stops with a bang. A low hum, then silence.
B: Oh.
A: Don't touch anything.
B: I haven't touched anything.
A: You pressed all the buttons.
B: I pressed *one* button. You pressed all the others. Afterwards.
A: I was correcting you.
S: A small alarm bell. It gives up.
B: Is that the alarm?
A: That was the alarm.
B: Somebody will have heard it.
A: It's Friday night. Everybody has gone home.
B: *You* haven't gone home.
A: No. And neither have you. Which floor were you going to?
B: Nine.
A: There's nothing on nine.
B: Isn't there?
A: There's one office on nine. It's been locked since the summer. It's mine.
S: Pause. Something metal falls on the floor.
A: What was that?
B: My keys.
A: That's a lot of keys.
B: I've got a lot of doors.
A: That one has a yellow label. It says "nine".
B: Does it? How funny.
A: Who are you?
B: I could ask you the same thing. You say that it's your office. But you were going *down*. At eleven at night. With a suitcase.
A: It's a small suitcase.
B: It's ticking.
S: Pause. Now we hear it. Tick, tick, tick.
A: That's my clock.
B: You carry a clock in a suitcase?
A: I'm taking it home. I was told to leave the building tonight. Twenty-six years, and they sent me an email.
B: Oh. That's... I'm sorry. I didn't know that.
A: Why should you know?
B: Because I'm the new one. I start on Monday. They gave me the keys to nine. They said that it was empty.
S: Pause. The clock ticks.
A: The window sticks. You have to hit it on the left.
B: On the left. Thank you.
A: And don't let them take the good chair.
B: Which one is the good chair?
A: You'll know when you sit on it.
S: A bang. The hum starts again. The lift moves.
B: Are we going up or down?
A: Do you know, I've stopped caring.
''')
P['lost']=('A: CLERK · B: VISITOR · T: INSPECTOR (your teacher)','''
S: Night. Rain on a glass roof, far above. A desk bell: ting.
A: Lost Property. We close at midnight, we open at midnight. What have you lost?
B: I'm not sure that I'm in the right place.
A: That's what the umbrellas say. What have you lost?
B: It's going to sound stupid.
A: Yesterday a man came in who'd lost his Tuesday. Try me.
B: I've lost a word.
A: Just one?
B: It was on the tip of my tongue. On the 8.15 train. I was going to say it to someone, and she got off, and when I opened my mouth, it wasn't there.
A: Long or short?
B: Short, I think. It was heavy for its size.
A: They often are. Wait here.
S: Footsteps. Drawers opening. From each drawer comes a tiny sound: a laugh, a dog, a door, the sea.
A: I've got "nevertheless". Somebody left it on a bus.
B: No.
A: "Marmalade"?
B: No. Whose laugh is that?
A: We don't know. It came in on Thursday. Nobody has asked for it. It's a good one, too.
B: That's terrible. How do you lose a laugh?
A: Slowly, usually.
S: A door bangs open. Heavy boots.
T: Inspector of Lost Property! Nobody move! How many items on the shelves tonight?
A: Four thousand and eleven, Inspector.
T: And how many people came to collect something this year?
A: Six.
T: Six! Then we shall close it. At the end of the month. Everything goes in the river.
B: You can't do that!
T: And who are you?
B: I'm number seven.
S: Pause. The rain.
T: Number seven. And what have you lost, number seven?
B: A word. I can't describe it. I'd have to use it.
T: Hm. When did you have it last?
B: This morning. She was getting off the train. My sister. She was going away for a year. I had it ready. And I said, "Have you got your ticket?"
S: Pause.
A: Drawer nine. At the bottom. It came in on the 8.15.
B: How do you know that it's mine?
A: It's still warm.
S: A drawer opens. One clear, quiet note, like a glass.
B: Oh. Yes. That's it. That's the one.
T: Well? What is it?
B: I'm sorry, Inspector. It isn't for you.
S: Running footsteps. The door. The rain gets louder, then softer.
T: Hm.
A: Seven, Inspector.
T: Seven. Yes. I can count. I suppose... that we could look at it again next year.
A: Was there anything else?
T: No. That is... on Thursday. I was at the theatre. Something was very funny, and since then...
A: Yes, Inspector?
T: You haven't, by any chance, been handed a laugh?
S: A drawer opens slowly. Music.
''')
def cue(s,n=4):
    w=re.sub(r'\*','',s).split(); return ('… ' if len(w)>n else '')+' '.join(w[-n:])
def render(name,who):
    cast,txt=P[name]; L=[l.split(': ',1) for l in txt.strip().split('\n')]; out=[]
    nm=dict(x.strip().split(': ') for x in cast.split('·'))
    if who=='all':
        for a,b in L: out.append(f'*[{b}]*' if a=='S' else f'**{nm[a].split(" (")[0]}** &nbsp; {b}'); out.append('')
        return '\n'.join(out)
    prev=None
    for a,b in L:
        if a==who:
            if prev and prev!='own': out.append(f'<span style="display:block;text-align:right;color:#666;font-size:9.5pt">{prev}</span>')
            out.append(b); out.append(''); prev='own'
        else: prev=('['+b.split('. ')[0].rstrip('.')+']') if a=='S' else cue(b)
    return '\n'.join(out)
def expand(s): return re.sub(r'\{\{play:(\w+):(\w+)\}\}',lambda m:render(m[1],m[2]),s)
CALLS=[('The Red Umbrella',6),('Slow Boat Home',3),('Rain on Tuesday',4),('Left at the Bridge',4),('Paris Is Closed',5),('Nothing to Report',3),('Good Night, Moscow',2),('Keep the Lights On',4)]
if __name__=='__main__':
    print(''.join(re.sub('[^A-Za-z]','',t)[n-1].upper() for t,n in CALLS))
    for k in P: print(k,len(P[k][1].split()))
    print(render('lift','A')[:700])
