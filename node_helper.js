const NodeHelper = require("node_helper");
const ping = require("ping");
const os = require("os");

function getLocalIp() {
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
        for (const net of nets[name] || []) {
            if (net.family === "IPv4" && !net.internal) {
                return net.address;
            }
        }
    }
    return "";
}

module.exports = NodeHelper.create({
    start: function() {
        console.log(this.name + " helper started ...");
    },
    socketNotificationReceived: function(notification, payload) {
        const config = payload.config;
        if (notification === "MMM_NETWORKSIGNAL_CHECK_SIGNAL") {
            const self = this;
            ping.promise
                .probe(config.server, {
                    timeout: config.maxTimeout,
                })
                .then(pong => {
                    // console.log(pong);
                    self.sendSocketNotification(
                        "MMM_NETWORKSIGNAL_RESULT_PING",
                        { ping: pong.time, ip: getLocalIp() },
                    );
                })
                .catch(err => {
                    // console.log(err);
                    self.sendSocketNotification(
                        "MMM_NETWORKSIGNAL_RESULT_PING",
                        { ping: 9999, ip: getLocalIp() },
                    );
                });
        }
    },
});
