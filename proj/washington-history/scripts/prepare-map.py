"""Refresh the committed DC Open Data map snapshot; rendering makes no requests."""
import concurrent.futures, datetime, json, pathlib, time, urllib.parse, urllib.request
from polygon_rings import group_rings
ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = 'https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/'
LAYERS = [('roadArea','Transportation_WebMercator/MapServer/61'),('building','Facility_and_Structure_WebMercator/MapServer/1'),('water','Environment_Water_WebMercator/MapServer/24'),('park','Recreation_WebMercator/MapServer/10')]
BBOX = [-77.063,38.881,-77.002,38.904]
def request(url):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url,timeout=45) as response: data=json.load(response)
            if 'error' in data: raise RuntimeError(data['error'])
            return data
        except Exception:
            if attempt==2: raise
            time.sleep(1)
def download(layer):
    kind,service=layer
    result=[]
    envelope=json.dumps(dict(xmin=BBOX[0],ymin=BBOX[1],xmax=BBOX[2],ymax=BBOX[3],spatialReference=dict(wkid=4326)))
    common=dict(f='json',where='1=1',geometry=envelope,geometryType='esriGeometryEnvelope',inSR='4326',spatialRel='esriSpatialRelIntersects')
    ids=request(BASE+service+'/query?'+urllib.parse.urlencode(dict(common,returnIdsOnly='true'))).get('objectIds',[])
    print(f'{kind}: downloading {len(ids)} features',flush=True)
    for start in range(0,len(ids),500):
        params=dict(f='json',objectIds=','.join(map(str,ids[start:start+500])),outSR='4326',returnGeometry='true',outFields='OBJECTID',maxAllowableOffset=0.000012)
        data=request(BASE+service+'/query?'+urllib.parse.urlencode(params))
        if data.get('exceededTransferLimit'): raise RuntimeError('Unexpected truncated ID batch')
        for item in data.get('features',[]):
            feature_rings=[]
            for ring in item.get('geometry',{}).get('rings',[]):
                if len(ring)<4: continue
                points=[[round(p[0],6),round(p[1],6)] for p in ring]
                if kind=='building':
                    area=abs(sum((points[i][0]-points[0][0])*(points[i+1][1]-points[0][1])-(points[i+1][0]-points[0][0])*(points[i][1]-points[0][1]) for i in range(len(points)-1)))*0.5*111320**2*0.778
                    if area<90: continue
                feature=dict(kind=kind,points=points)
                if kind=='building': feature['height']=13
                feature_rings.append(feature)
            result.extend(group_rings(feature_rings))
    if not result: raise RuntimeError('No features returned for '+service)
    print(f'{kind}: {len(result)} polygons',flush=True)
    return result
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    features=[f for group in pool.map(download,LAYERS) for f in group]
snapshot=dict(source='DC GIS / DC Open Data',sourceUrl=BASE,bbox=BBOX,fetchedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),layers=[p for _,p in LAYERS],features=features)
target=ROOT/'src/data/map.json';target.parent.mkdir(parents=True,exist_ok=True)
temp=target.with_suffix('.tmp');temp.write_text(json.dumps(snapshot,separators=(',',':')));temp.replace(target)
print(f'Saved {len(features)} polygons to {target}',flush=True)
