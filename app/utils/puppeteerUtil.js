const chromium = require("@sparticuz/chromium");

exports.getBrowserPath = async () => {
    console.log(this.isLambdaEnv());
    
    if (this.isLambdaEnv()) {
        return await chromium.executablePath();
    }
    return "chrome/mac_arm-139.0.7258.66/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
};

exports.isLambdaEnv = () => {
    return process.env.ENV == "LAMBDA";
};

exports.isLocalEnv = () => {
    return process.env.ENV == "LOCAL";
};
