"""Preserve ArcGIS clockwise exterior rings and counterclockwise interior rings."""
def signed_area(points):
    x,y=points[0]
    return sum((a[0]-x)*(b[1]-y)-(b[0]-x)*(a[1]-y) for a,b in zip(points,points[1:]))/2

def contains(ring,point):
    x,y=point;inside=False
    for a,b in zip(ring,ring[1:]):
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:
            inside=not inside
    return inside

def group_rings(features):
    outers=[f for f in features if signed_area(f['points'])<0]
    holes=[f for f in features if signed_area(f['points'])>=0]
    for hole in holes:
        candidates=[f for f in outers if f['kind']==hole['kind'] and contains(f['points'],hole['points'][0])]
        if not candidates:
            # Generalized source geometry can contain isolated reversed rings.
            # Preserve their area as an exterior rather than dropping a feature.
            hole['points'].reverse()
            outers.append(hole)
            continue
        outer=min(candidates,key=lambda f:abs(signed_area(f['points'])))
        outer.setdefault('holes',[]).append(hole['points'])
    return outers
