"""La quatrième frappe · Refaire le recensement sans dépendances.
    python -B -I -S -X utf8 recenser.py
Aucun fichier écrit. Python 3.10 ou ultérieur. Les résultats attendus sont
lus seulement après le calcul. Le navigateur et Node.js ne sont pas utilisés.
"""
import csv
import math
import json
from pathlib import Path
from functools import cache
from itertools import combinations
from collections import defaultdict

@cache
def nombre(n,k):
    """Chaque mot se décompose en répétitions d'un seul mot de période minimale."""
    t=math.comb(n,k)
    for d in range(2,math.gcd(n,k)+1):
        if n%d==k%d==0:
            t-=(n//d)*nombre(n//d,k//d)
    assert t%n==0
    return t//n

def bruts(n,k):
    # Mot de valeur binaire minimale. Le bit supérieur est 0, le dernier 1.
    haut=1<<(n-1)
    for m in range(1,haut,2):
        if m.bit_count()!=k:continue
        r=m
        for _ in range(1,n):
            r=(r>>1)+haut*(r&1)
            if r<=m:break
        else: yield m

def cases(m,n):
    return [i for i in range(n) if m&(1<<i)]

def distances(m,n):
    # Fréquence des distances courtes pour chaque paire de frappes non ordonnée.
    # Les diamètres sont comptés une seule fois.
    t=bytearray(n//2+1)
    for i,j in combinations(cases(m,n),2):
        d=j-i
        t[d if d*2<=n else n-d]+=1
    return bytes(t)

def reflet(a,b,n):
    mot=bin(a)[2:].zfill(n)
    return bin(b)[2:].zfill(n)[::-1] in mot*2

def triples(a,b,n):
    # Les positions de départ d'un succès font partie des frappes.
    # Lecture de deux exemplaires accolés pour traiter la jonction.
    sa,sb=cases(a,n),cases(b,n)
    ta=bin(a)[2:].zfill(n)[::-1]*2
    tb=bin(b)[2:].zfill(n)[::-1]*2
    for i,j in combinations(range(1,n),2):
        ca=sum(ta[x+i]==ta[x+j]=="1" for x in sa)
        cb=sum(tb[x+i]==tb[x+j]=="1" for x in sb)
        if ca!=cb:return False
    return True

def intervalles(m,n):
    s=cases(m,n)
    return sorted(y-x for x,y in zip(s,s[1:]+[s[0]+n]))

def pochoirs(m,n):
    # Construire chaque quadruplet réalisé, ancré sur sa première frappe.
    s=cases(m,n)
    res=defaultdict(int)
    for i in s:
        u=sorted((j-i)%n for j in s if j!=i)
        for h in combinations(u,3):res[h]+=1
    return res

def contre(n,k):
    # La clé ne retient que les paires de frappes. Tout faux candidat
    # est ensuite éliminé au premier écart sur un trio.
    classes={}
    nb=0
    for m in bruts(n,k):
        nb+=1
        d=distances(m,n)
        classe=classes.get(d)
        if classe is None:classes[d]=m
        elif isinstance(classe,int):classes[d]=[classe,m]
        else:classe.append(m)
    if nb!=nombre(n,k):
        raise ValueError(("Nombre de boucles",n,k,nb,nombre(n,k)))
    nb2=0
    paires=[]
    for classe in classes.values():
        if isinstance(classe,int):continue
        for a,b in combinations(classe,2):
            if reflet(a,b,n):continue
            nb2+=1
            if not triples(a,b,n): continue
            a4,b4=pochoirs(a,n),pochoirs(b,n)
            dif=[(abs(a4[h]-b4[h]),h,a4[h],b4[h]) for h in combinations(range(1,n),3)if a4[h]!=b4[h]]
            best=max(dif,key=lambda t:t[0])if dif else (0,None,0,0)
            paires.append(dict(n=n,k=k,a=a,b=b,memes=intervalles(a,n)==intervalles(b,n),ecart=best[0],
                             trous=list(best[1])+list(best[2:]) if dif else None,nombre=len(dif)))
    return dict(n=n,k=k,boucles=nb,paires2=nb2,paires3=len(paires),memesDelais=sum(p["memes"] for p in paires),
                paires4=sum(p["nombre"]==0 for p in paires)),paires

if __name__=="__main__":
    lignes=[]
    paires=[]
    for n in range(8,25):
        for k in range(4,n//2+1):
            ligne,p=contre(n,k)
            lignes.append(ligne)
            paires.extend(p)
        print(n,sum(r["boucles"] for r in lignes if r["n"]==n),len(paires),flush=True)
    paires.sort(key=lambda p:(not p["memes"],p["n"],p["k"],-p["ecart"],p["a"],p["b"]))
    dossier=Path(__file__).resolve().parent/"donnees"
    with (dossier/"recensement.csv").open(encoding="utf8",newline="") as f:
        csv_lignes=list(csv.reader(f))[1:]
    if [[int(i) for i in r] for r in csv_lignes]!=[list(r.values()) for r in lignes]:
        raise ValueError("Comptes différents dans recensement.csv")
    texte=(dossier/"paires.js").read_text(encoding="utf8")
    attendu=json.loads(texte.split("=",1)[1].strip().removesuffix(";"))
    reels=[[format(p[c],"0%db"%p["n"])[::-1] for c in ("a","b")] for p in paires]
    if reels!=attendu:
        raise ValueError("Boucles différentes dans paires.js")
    print("Lignes et paires reproduites",len(lignes),len(paires))
    for nom in ("boucles","paires2","paires3","memesDelais","paires4"):
        print(nom,sum(r[nom] for r in lignes))
    print("Contrôle complet réussi.")
