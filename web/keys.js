// 扩展包的公钥：名字 -> SPKI（base64）。只收用对应私钥签过的包；私钥从不放进项目。OLD 是早先直接交给用户的包，按内容认。
const KEYS = { 'shop-1': 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAENm1sIWfjRRLOn5g0Igx3T6dMSJ8RMLf1sHGMR8aPy45har9Ca3VfVKC06znmXPFwvdwIqVoYStVR9K+nqpIXJA==' };
const OLD = ['gift:cc580524ac6e49e8a7e87af107b0277e48bacafefcdc0c67b27c5e98a3a75a56'];
// 发布公钥：官方安装包用另一把钥匙签名。私钥由作者自己保管，从不放进项目。release-1 从 2026-12-26 起用。
const RELEASE = { 'release-1': 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEmkuI8z2Af3DGLKJ45j+xwCc7WciofQYy1cLvltqy3EOOw2SFkfuwtbZQGrBiZ0mEWJYG4Tsa8xZIJiGzEzsSdQ==' };
