pub fn haversine(a: (f64,f64), b: (f64,f64)) -> f64 {
    let rad = std::f64::consts::PI / 180.0;
    let (p1,p2)=(a.0*rad,b.0*rad);
    let dp=(b.0-a.0)*rad; let dl=(b.1-a.1)*rad;
    let h=(dp/2.0).sin().powi(2)+p1.cos()*p2.cos()*(dl/2.0).sin().powi(2);
    6_371_000.0*2.0*h.sqrt().atan2((1.0-h).sqrt())
}
pub fn route_distance(points: &[(f64,f64)]) -> f64 {
    points.windows(2).map(|pair|haversine(pair[0],pair[1])).sum()
}
