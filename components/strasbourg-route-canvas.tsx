'use client'

import { useEffect, useRef, useState } from 'react'
import type { Map as LMap, Marker } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Waypoint } from './strasbourg-map'

export function RouteCanvas({timeline,lat,lon,viewKey,moving}:{timeline:Waypoint[];lat:number;lon:number;viewKey:string;moving:boolean}) {
  const node=useRef<HTMLDivElement>(null)
  const map=useRef<LMap|null>(null)
  const pin=useRef<Marker|null>(null)
  const initial=useRef<[number,number]>([lat,lon])
  const [ready,setReady]=useState(false)
  const [failed,setFailed]=useState(false)
  const previous=useRef('')
  useEffect(()=>{
    let cancelled=false
    import('leaflet').then(L=>{
      if(cancelled || !node.current) return
      const m=L.map(node.current,{scrollWheelZoom:false}).setView(initial.current,10)
      map.current=m
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19}).addTo(m)
      L.polyline(timeline.map(p=>[p[2],p[3]]),{color:'#814025',weight:3,dashArray:'6 7'}).addTo(m)
      const seen=new Set<string>()
      for(const [,name,y,x] of timeline) if(!seen.has(name)){
        seen.add(name)
        L.circleMarker([y,x],{radius:6,color:'#184c40',fillColor:'#fff7dd',fillOpacity:1}).bindTooltip(name).addTo(m)
      }
      pin.current=L.marker(initial.current,{keyboard:false,alt:'Posición simulada',icon:L.divIcon({className:'als-pin',html:'<span></span>',iconSize:[24,24],iconAnchor:[12,12]})}).addTo(m)
      setReady(true)
    }).catch(()=>{if(!cancelled)setFailed(true)})
    return ()=>{cancelled=true;map.current?.remove();map.current=null;pin.current=null}
  },[timeline])
  useEffect(()=>{
    if(!ready || !map.current) return
    pin.current?.setLatLng([lat,lon])
    const changed=previous.current!==viewKey
    if(changed || !map.current.getBounds().contains([lat,lon])){
      const animate=Boolean(previous.current)&&!matchMedia('(prefers-reduced-motion: reduce)').matches
      map.current.stop().flyTo([lat,lon],moving?8:11,{animate,duration:.65})
    }
    previous.current=viewKey
  },[ready,lat,lon,viewKey,moving])
  return <div className="als-canvas" ref={node} role="region" aria-label="Mapa interactivo del itinerario simulado">{failed && <a href={'https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon}>Abrir posición prevista en el mapa</a>}</div>
}
