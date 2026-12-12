pub fn transfer_risk(layover: f64, transit: f64, mu: f64, sigma: f64, gamma: f64) -> f64 {
    let available = layover - transit;
    if available <= gamma { return 1.0; }
    let z = (available - gamma).ln();
    let standardized = (z - mu) / (sigma * std::f64::consts::SQRT_2);
    0.5 * erfc(standardized)
}
fn erfc(x: f64) -> f64 {
    let z = x.abs();
    let t = 1.0 / (1.0 + 0.5 * z);
    let ans = t * (-z*z - 1.26551223 + t*(1.00002368 + t*(0.37409196 + t*(0.09678418 + t*(-0.18628806 + t*(0.27886807 + t*(-1.13520398 + t*(1.48851587 + t*(-0.82215223 + t*0.17087277))))))))).exp();
    if x >= 0.0 { ans } else { 2.0 - ans }
}
#[cfg(test)]
mod tests {
 use super::*;
 #[test] fn golden_transfer_vector(){let p=transfer_risk(75.0,38.0,2.45,0.82,-10.0);assert!((p-0.0435).abs()<0.001);}
}
